import { hasLivePairHeadroom } from './live-headroom.ts';
import { validationCookie } from './validation-session.ts';
import { readFileSync, writeFileSync } from 'node:fs';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { createWorker } from '../src/worker.ts';
// Named live cases. Pairs differ by one material input so A11 can compare explanations.
const cases: Record<
  string,
  { action: 'home-advice' | 'outdoor'; input: (now: number) => Record<string, unknown> }
> = {
  home: {
    action: 'home-advice',
    input: () => ({ activity: 'cooking', locality: 'bandra-west', equipment: ['outdoor-exhaust'] }),
  },
  'home-airing': {
    action: 'home-advice',
    input: () => ({ activity: 'airing-out', locality: 'bandra-west' }),
  },
  outdoor: {
    action: 'outdoor',
    input: () => ({
      activity: 'family-outing',
      locality: 'bandra-west',
      radiusKm: 5,
      mode: 'walking',
    }),
  },
  'outdoor-walking': {
    action: 'outdoor',
    input: (now) => ({
      activity: 'walking',
      locality: 'bandra-west',
      radiusKm: 5,
      mode: 'walking',
      end: new Date(now + 12 * 3_600_000).toISOString(),
    }),
  },
  'outdoor-play-driving': {
    action: 'outdoor',
    input: (now) => ({
      activity: 'children-play',
      locality: 'bandra-west',
      radiusKm: 5,
      mode: 'driving',
      end: new Date(now + 12 * 3_600_000).toISOString(),
    }),
  },
};
const name =
  process.argv.find((value) => value.startsWith('--case='))?.split('=')[1] ??
  process.argv.find((value) => value.startsWith('--feature='))?.split('=')[1];
if (!process.argv.includes('--live') || !name || !cases[name])
  throw new Error(
    'Use --live --case=' + Object.keys(cases).join('|') + ' for one protected request pair',
  );
const config = readFileSync('.dev.vars', 'utf8'),
  value = (key: string) =>
    config
      .split(/\r?\n/)
      .find((line) => line.startsWith(key + '='))
      ?.slice(key.length + 1)
      .trim() ?? '';
const path = '.scratch/smogshift-mvp/evidence/' + name + '-live.json';
try {
  if (JSON.parse(readFileSync(path, 'utf8')).result?.generation === 'ai')
    throw new Error(
      'This live case already succeeded; review its evidence instead of repeating it',
    );
} catch (error) {
  if (error instanceof Error && error.message.startsWith('This live')) throw error;
}
const runtime = new Miniflare({
  ...convertV4MiniflareOptions({
    workers: [
      {
        modules: true,
        script: 'export default {fetch(){return new Response("validation host");}}',
        compatibilityDate: '2026-11-28',
        d1Databases: ['DB'],
      },
    ],
  }),
  resourcePersistencePath: '.wrangler/gemini-validation',
});
try {
  const DB = await runtime.getD1Database('DB');
  const providerDiagnostics: Array<Record<string, unknown>> = [];
  const worker = createWorker({
      gemini: {
        model: value('GEMINI_MODEL'),
        apiKey: value('GEMINI_API_KEY'),
        prepare() {
          throw new Error('Consumer must prepare');
        },
        transport: async (url, init) => {
          const response = await fetch(url, init);
          providerDiagnostics.push({
            stage: String(url).endsWith(':countTokens') ? 'count' : 'generate',
            httpStatus: response.status,
          });
          return response;
        },
      },
    }),
    env = {
      DB,
      SESSION_SECRET: value('SESSION_SECRET'),
      EXTERNAL_API_ENABLED: 'true',
      GEMINI_API_KEY: value('GEMINI_API_KEY'),
      GEMINI_MODEL: value('GEMINI_MODEL'),
    },
    origin = 'https://local-validation.smogshift.test';
  const cookie = await validationCookie(
    async () =>
      (
        await worker.fetch(
          new Request(origin + '/api/session', { method: 'POST', headers: { Origin: origin } }),
          env,
        )
      ).headers
        .get('Set-Cookie')!
        .split(';')[0],
  );
  if (!(await hasLivePairHeadroom(DB, cookie))) {
    console.log(
      'Deferred: fewer than two session requests available. No provider dispatch attempted.',
    );
  } else {
    await DB.prepare("UPDATE app_settings SET value='true' WHERE key='external_api_enabled'").run();
    try {
      const selected = cases[name],
        input = selected.input(Date.now());
      const response = await worker.fetch(
        new Request(origin + '/api/' + selected.action, {
          method: 'POST',
          headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' },
          body: JSON.stringify({ submissionId: crypto.randomUUID(), input }),
        }),
        env,
      );
      const result = await response.json();
      writeFileSync(
        path,
        JSON.stringify(
          {
            checkedAt: new Date().toISOString(),
            case: name,
            syntheticPersonalContext: true,
            httpStatus: response.status,
            providerDiagnostics,
            ...result,
          },
          null,
          2,
        ) + '\n',
      );
      console.log(
        name,
        response.status,
        result.result?.generation,
        result.result?.aiStatus,
        result.result?.environment?.status,
        result.result?.window?.kind,
      );
    } finally {
      await DB.prepare(
        "UPDATE app_settings SET value='false' WHERE key='external_api_enabled'",
      ).run();
    }
  }
} finally {
  await runtime.dispose();
}

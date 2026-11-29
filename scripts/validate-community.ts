import { hasLivePairHeadroom } from './live-headroom.ts';
import { validationCookie } from './validation-session.ts';
import { readFileSync, writeFileSync } from 'node:fs';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { createWorker } from '../src/worker.ts';

if (!process.argv.includes('--live'))
  throw new Error('Explicit --live required for one guarded Gemini request');
const config = readFileSync('.dev.vars', 'utf8');
const value = (name: string) =>
  config
    .split(/\r?\n/)
    .find((line) => line.startsWith(name + '='))
    ?.slice(name.length + 1)
    .trim() ?? '';
const secret = value('SESSION_SECRET');
if (!secret || secret.length < 32) throw new Error('Private local signing configuration missing');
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
  for (const file of ['0001-foundation.sql', '0002-reservations.sql', '0003-source-cache.sql'])
    await DB.exec(readFileSync(`migrations/${file}`, 'utf8').replaceAll('\n', ' '));
  await DB.prepare("UPDATE app_settings SET value='true' WHERE key='external_api_enabled'").run();
  try {
    const worker = createWorker();
    const env = {
      DB,
      SESSION_SECRET: secret,
      EXTERNAL_API_ENABLED: 'true',
      GEMINI_API_KEY: value('GEMINI_API_KEY'),
      GEMINI_MODEL: value('GEMINI_MODEL'),
    };
    const origin = 'https://local-validation.smogshift.test';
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
    const cases = [
      [
        'construction-dust',
        'Dust leaves uncovered construction materials near our shared entrance.',
        'resident',
      ],
      [
        'waste-burning',
        'Mixed waste is being burned beside the collection area. We can arrange collection instead.',
        'management',
      ],
      ['vehicle-idling', 'Drivers wait with engines running near the pickup area.', 'resident'],
      [
        'cleaning-dust',
        'Dry sweeping raises visible dust in the shared corridor. Existing mops are available.',
        'management',
      ],
    ];
    for (const [scenario, description, role] of cases) {
      const path = '.scratch/smogshift-mvp/evidence/community-' + scenario + '.json';
      try {
        const previous = JSON.parse(readFileSync(path, 'utf8'));
        if (previous.result?.generation === 'ai' && previous.review?.passed !== false) continue;
      } catch {}
      if (!(await hasLivePairHeadroom(DB, cookie))) {
        console.log(
          'Deferred: fewer than two session requests available. No provider dispatch attempted.',
        );
        break;
      }
      const response = await worker.fetch(
        new Request(origin + '/api/community', {
          method: 'POST',
          headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            submissionId: crypto.randomUUID(),
            input: { scenario, description, role },
          }),
        }),
        env,
      );
      const result = await response.json();
      writeFileSync(
        path,
        JSON.stringify(
          { checkedAt: new Date().toISOString(), httpStatus: response.status, ...result },
          null,
          2,
        ) + '\n',
      );
      console.log(scenario, response.status, result.result?.generation, result.result?.aiStatus);
      if (result.result?.aiStatus === 'limited' || response.status !== 200) break;
    }
  } finally {
    await DB.prepare(
      "UPDATE app_settings SET value='false' WHERE key='external_api_enabled'",
    ).run();
  }
} finally {
  await runtime.dispose();
}

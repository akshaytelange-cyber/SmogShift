import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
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
    const statuses: number[] = [];
    const worker = createWorker({
      gemini: {
        model: value('GEMINI_MODEL'),
        apiKey: value('GEMINI_API_KEY'),
        prepare: () => ({
          feature: 'community',
          context: {
            userReported: 'Vehicles wait with engines running near the pickup area.',
            role: 'resident',
            reviewedAction: {
              id: 'idling-engine',
              action:
                'Ask drivers to switch off avoidable idling only when safely parked, preserving emergency and operational needs.',
            },
          },
          allowedActionIds: ['idling-engine'],
        }),
        transport: async (input, init) => {
          const response = await fetch(input, init);
          statuses.push(response.status);
          return response;
        },
      },
    });
    const env = { DB, SESSION_SECRET: secret, EXTERNAL_API_ENABLED: 'true' };
    const origin = 'https://local-validation.smogshift.test';
    const cookie = (
      await worker.fetch(
        new Request(`${origin}/api/session`, { method: 'POST', headers: { Origin: origin } }),
        env,
      )
    ).headers
      .get('Set-Cookie')!
      .split(';')[0];
    const response = await worker.fetch(
      new Request(`${origin}/api/ai-check`, {
        method: 'POST',
        headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionId: crypto.randomUUID(),
          input: { locality: 'bandra-west' },
        }),
      }),
      env,
    );
    const result = await response.json();
    mkdirSync('.scratch/smogshift-mvp/evidence', { recursive: true });
    writeFileSync(
      '.scratch/smogshift-mvp/evidence/gemini-validation.json',
      JSON.stringify(
        {
          checkedAt: new Date().toISOString(),
          httpStatus: response.status,
          upstreamStatuses: statuses,
          ...result,
        },
        null,
        2,
      ) + '\n',
    );
    console.log(
      `Guarded Gemini validation HTTP ${response.status}; non-secret evidence saved. No retry.`,
    );
    if (response.status !== 200) process.exitCode = 1;
  } finally {
    await DB.prepare(
      "UPDATE app_settings SET value='false' WHERE key='external_api_enabled'",
    ).run();
  }
} finally {
  await runtime.dispose();
}

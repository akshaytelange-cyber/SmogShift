import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import worker from '../src/worker.ts';

test('Worker reports local database readiness without enabling external calls', async () => {
  const runtime = new Miniflare(
    convertV4MiniflareOptions({
      workers: [
        {
          modules: true,
          script: 'export default { fetch() { return new Response("binding host"); } };',
          compatibilityDate: '2026-11-28',
          d1Databases: ['DB'],
          bindings: { EXTERNAL_API_ENABLED: 'false' },
        },
      ],
    }),
  );
  try {
    const database = await runtime.getD1Database('DB');
    await database.exec(
      readFileSync('migrations/0001-foundation.sql', 'utf8').replaceAll('\n', ' '),
    );
    const response = await worker.fetch(new Request('http://localhost/api/health'), {
      DB: database,
      EXTERNAL_API_ENABLED: 'false',
    });
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { database: 'ready', externalApis: 'disabled' });
  } finally {
    await runtime.dispose();
  }
});

test('Worker fails closed when its database is missing', async () => {
  const response = await worker.fetch(new Request('http://localhost/api/health'), {});
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { database: 'unavailable', externalApis: 'disabled' });
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
});

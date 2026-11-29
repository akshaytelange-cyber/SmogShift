import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.ts';

const origin = 'https://smogshift.test';
const secret = 'worker-edge-fixture-secret-at-least-32-characters';

test('health reports an unreadable database as unavailable and external APIs as disabled', async () => {
  const failing = {
    prepare() {
      throw new Error('Synthetic database failure');
    },
  };
  const response = await worker.fetch(new Request(origin + '/api/health'), {
    DB: failing as never,
    SESSION_SECRET: secret,
    EXTERNAL_API_ENABLED: 'true',
  });
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { database: 'unavailable', externalApis: 'disabled' });

  const missing = await worker.fetch(new Request(origin + '/api/health'), {
    SESSION_SECRET: secret,
    EXTERNAL_API_ENABLED: 'true',
  });
  assert.equal(missing.status, 503);
});

test('unknown API paths answer with an honest unavailable status instead of the app shell', async () => {
  const response = await worker.fetch(new Request(origin + '/api/not-a-feature'), {
    SESSION_SECRET: secret,
    EXTERNAL_API_ENABLED: 'false',
  });
  assert.equal(response.status, 503);
  assert.equal((await response.json()).status, 'unavailable');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import worker, { createWorker } from '../src/worker.ts';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import type { Database } from '../src/env.ts';

async function database(resourcePersistencePath?: string) {
  const runtime = new Miniflare({
    ...convertV4MiniflareOptions({
      workers: [
        {
          modules: true,
          script: 'export default {fetch(){return new Response("test");}}',
          compatibilityDate: '2026-11-28',
          d1Databases: ['DB'],
        },
      ],
    }),
    resourcePersistencePath,
  });
  const DB = await runtime.getD1Database('DB');
  for (const file of ['0001-foundation.sql', '0002-reservations.sql', '0003-source-cache.sql'])
    await DB.exec(readFileSync(`migrations/${file}`, 'utf8').replaceAll('\n', ' '));
  await DB.prepare("UPDATE app_settings SET value='true' WHERE key='external_api_enabled'").run();
  return { runtime, DB };
}

const caps = { global: { minute: 3, day: 5, month: 6 }, session: { minute: 2, day: 4, month: 5 } };
function submission(cookie: string, id = crypto.randomUUID(), input: unknown = { text: 'test' }) {
  return new Request(`${origin}/api/quota-fixture`, {
    method: 'POST',
    headers: {
      Origin: origin,
      Cookie: cookie,
      'Content-Type': 'application/json',
      'CF-Connecting-IP': '192.0.2.10',
    },
    body: JSON.stringify({ submissionId: id, input }),
  });
}

const secret = 'local-test-only-secret-with-at-least-32-characters';
const origin = 'https://smogshift.test';
function sessionRequest(headers: Record<string, string> = {}) {
  return new Request(`${origin}/api/session`, {
    method: 'POST',
    headers: { Origin: origin, ...headers },
  });
}

test('same-origin sessions are signed, private, expiring and stable across reset', async () => {
  const env = { SESSION_SECRET: secret };
  const response = await worker.fetch(sessionRequest(), env);
  assert.equal(response.status, 200);
  const cookie = response.headers.get('Set-Cookie')!;
  assert.match(cookie, /HttpOnly; Secure; SameSite=Strict; Max-Age=86400/);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  const pair = cookie.split(';')[0];
  const reset = await worker.fetch(
    new Request(`${origin}/api/reset`, {
      method: 'POST',
      headers: { Origin: origin, Cookie: pair },
    }),
    env,
  );
  assert.equal(reset.status, 200);
  assert.equal(reset.headers.get('Set-Cookie')!.split(';')[0], pair);
  const tampered = await worker.fetch(sessionRequest({ Cookie: `${pair}x` }), env);
  assert.equal(tampered.status, 401);
  assert.equal(
    (await worker.fetch(sessionRequest({ Origin: 'https://evil.test' }), env)).status,
    403,
  );
  assert.equal(
    (await worker.fetch(new Request(`${origin}/api/session`, { method: 'POST' }), env)).status,
    403,
  );
  assert.equal((await worker.fetch(sessionRequest(), {})).status, 503);
});

test('concurrent D1 reservations enforce session and global caps with single-dispatch deduplication', async () => {
  const { runtime, DB } = await database();
  let calls = 0;
  const app = createWorker({
    providers: {
      'quota-fixture': {
        pool: 'fixture',
        budgets: { requests: caps },
        validate: (input) => input,
        units: () => ({ requests: 1 }),
        dispatch: async () => {
          calls++;
          return { message: 'fixture' };
        },
      },
    },
  });
  const env = { DB, SESSION_SECRET: secret, EXTERNAL_API_ENABLED: 'true' };
  try {
    const cookie = (await app.fetch(sessionRequest(), env)).headers
      .get('Set-Cookie')!
      .split(';')[0];
    const responses = await Promise.all(
      Array.from({ length: 12 }, () => app.fetch(submission(cookie), env)),
    );
    assert.equal(responses.filter((response) => response.status === 200).length, 2);
    assert.equal(calls, 2);
    const cookie2 = (await app.fetch(sessionRequest(), env)).headers
      .get('Set-Cookie')!
      .split(';')[0];
    const id = crypto.randomUUID();
    const duplicate = await Promise.all([
      app.fetch(submission(cookie2, id), env),
      app.fetch(submission(cookie2, id), env),
    ]);
    assert.deepEqual(duplicate.map((response) => response.status).sort(), [200, 409]);
    assert.equal(calls, 3);
    assert.equal((await app.fetch(submission(cookie2), env)).status, 429);
    assert.equal(calls, 3);
  } finally {
    await runtime.dispose();
  }
});

test('UTC boundaries count midnight, failed multi-unit reservations change no budgets, and reset retains limits', async () => {
  const { runtime, DB } = await database();
  let now = Date.UTC(2026, 10, 28);
  let calls = 0;
  const app = createWorker({
    now: () => now,
    providers: {
      'quota-fixture': {
        pool: 'fixture',
        budgets: {
          requests: {
            global: { minute: 100, day: 2, month: 3 },
            session: { minute: 100, day: 2, month: 3 },
          },
          tokens: {
            global: { minute: 100, day: 100, month: 1000 },
            session: { minute: 100, day: 100, month: 1000 },
          },
        },
        validate: (input) => input,
        units: (input) => ({ requests: 1, tokens: (input as { tokens: number }).tokens }),
        dispatch: async () => {
          calls++;
          return {};
        },
      },
    },
  });
  const env = { DB, SESSION_SECRET: secret, EXTERNAL_API_ENABLED: 'true' };
  try {
    const cookie = (await app.fetch(sessionRequest(), env)).headers
      .get('Set-Cookie')!
      .split(';')[0];
    assert.equal(
      (await app.fetch(submission(cookie, undefined, { tokens: 101 }), env)).status,
      429,
    );
    assert.equal((await app.fetch(submission(cookie, undefined, { tokens: 50 }), env)).status, 200);
    now++;
    assert.equal((await app.fetch(submission(cookie, undefined, { tokens: 50 }), env)).status, 200);
    now += 60_000;
    assert.equal((await app.fetch(submission(cookie, undefined, { tokens: 1 }), env)).status, 429);
    await app.fetch(
      new Request(`${origin}/api/reset`, {
        method: 'POST',
        headers: { Origin: origin, Cookie: cookie },
      }),
      env,
    );
    assert.equal((await app.fetch(submission(cookie, undefined, { tokens: 1 }), env)).status, 429);
    now = Date.UTC(2026, 10, 29, 0, 1);
    const cookie2 = (await app.fetch(sessionRequest(), env)).headers
      .get('Set-Cookie')!
      .split(';')[0];
    assert.equal((await app.fetch(submission(cookie2, undefined, { tokens: 1 }), env)).status, 200);
    assert.equal((await app.fetch(submission(cookie2, undefined, { tokens: 1 }), env)).status, 429);
    assert.equal(calls, 3);
  } finally {
    await runtime.dispose();
  }
});

test('IP throttling spans midnight and client session replacement without storing raw addresses', async () => {
  const { runtime, DB } = await database();
  let now = Date.UTC(2026, 10, 28, 23, 59, 59);
  let calls = 0;
  const high = {
    global: { minute: 100, day: 100, month: 100 },
    session: { minute: 100, day: 100, month: 100 },
  };
  const app = createWorker({
    now: () => now,
    providers: {
      'quota-fixture': {
        pool: 'fixture',
        budgets: { requests: high },
        validate: (input) => input,
        units: () => ({ requests: 1 }),
        dispatch: async () => {
          calls++;
          return {};
        },
      },
    },
  });
  const env = { DB, SESSION_SECRET: secret, EXTERNAL_API_ENABLED: 'true' };
  try {
    for (let i = 0; i < 10; i++) {
      const cookie = (await app.fetch(sessionRequest(), env)).headers
        .get('Set-Cookie')!
        .split(';')[0];
      assert.equal((await app.fetch(submission(cookie), env)).status, 200);
    }
    now += 2000;
    const cookie = (await app.fetch(sessionRequest(), env)).headers
      .get('Set-Cookie')!
      .split(';')[0];
    assert.equal((await app.fetch(submission(cookie), env)).status, 429);
    assert.equal(calls, 10);
    now += 60_000;
    assert.equal((await app.fetch(submission(cookie), env)).status, 200);
  } finally {
    await runtime.dispose();
  }
});

test('kill switch stops new dispatch, failed and ambiguous attempts stay charged, storage failures fail closed', async () => {
  const { runtime, DB } = await database();
  let calls = 0;
  let finish: () => void = () => {};
  const pending = new Promise<void>((resolve) => {
    finish = resolve;
  });
  const app = createWorker({
    providers: {
      'quota-fixture': {
        pool: 'fixture',
        budgets: { requests: caps },
        validate: (input) => input,
        units: () => ({ requests: 1 }),
        dispatch: async () => {
          calls++;
          await pending;
          throw new Error('private provider details');
        },
      },
    },
  });
  const env = { DB, SESSION_SECRET: secret, EXTERNAL_API_ENABLED: 'true' };
  try {
    const cookie = (await app.fetch(sessionRequest(), env)).headers
      .get('Set-Cookie')!
      .split(';')[0];
    const inflight = app.fetch(submission(cookie), env);
    // Wait for the observable outbound seam, not private reservation steps.
    while (calls === 0) await new Promise((resolve) => setTimeout(resolve, 5));
    await DB.prepare(
      "UPDATE app_settings SET value='false' WHERE key='external_api_enabled'",
    ).run();
    assert.equal((await app.fetch(submission(cookie), env)).status, 503);
    assert.equal(calls, 1);
    finish();
    assert.deepEqual(await (await inflight).json(), { status: 503, outcome: 'unavailable' });
    await DB.prepare("UPDATE app_settings SET value='true' WHERE key='external_api_enabled'").run();
    assert.equal((await app.fetch(submission(cookie), env)).status, 503);
    assert.equal((await app.fetch(submission(cookie), env)).status, 429);
    assert.equal(calls, 2);
    const broken: Database = {
      prepare() {
        throw new Error('private storage details');
      },
      async batch() {
        throw new Error('storage');
      },
    };
    assert.equal((await app.fetch(submission(cookie), { ...env, DB: broken })).status, 503);
    assert.equal(calls, 2);
  } finally {
    finish();
    await runtime.dispose();
  }
});

test('expiry, unrelated cookies, oversized and invalid inputs never dispatch', async () => {
  const { runtime, DB } = await database();
  let now = Date.UTC(2026, 10, 28);
  let calls = 0;
  const app = createWorker({
    now: () => now,
    providers: {
      'quota-fixture': {
        pool: 'fixture',
        budgets: { requests: caps },
        validate() {
          throw new Error('invalid');
        },
        units: () => ({ requests: 1 }),
        dispatch: async () => {
          calls++;
          return {};
        },
      },
    },
  });
  const env = { DB, SESSION_SECRET: secret, EXTERNAL_API_ENABLED: 'true' };
  try {
    const cookie = (await app.fetch(sessionRequest(), env)).headers
      .get('Set-Cookie')!
      .split(';')[0];
    assert.equal((await app.fetch(submission(cookie), env)).status, 400);
    assert.equal(
      (await app.fetch(submission(cookie, undefined, { text: 'x'.repeat(9000) }), env)).status,
      413,
    );
    assert.equal((await app.fetch(submission('unrelated=cookie'), env)).status, 401);
    now += 86_400_000;
    assert.equal((await app.fetch(submission(cookie), env)).status, 401);
    assert.equal(calls, 0);
  } finally {
    await runtime.dispose();
  }
});

test('D1 reservations survive full runtime restart and ambiguous commits never dispatch', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'smogshift-quota-'));
  let store = await database(directory);
  let calls = 0;
  const app = createWorker({
    providers: {
      'quota-fixture': {
        pool: 'fixture',
        budgets: { requests: caps },
        validate: (input) => input,
        units: () => ({ requests: 1 }),
        dispatch: async () => {
          calls++;
          return {};
        },
      },
    },
  });
  let env = { DB: store.DB as Database, SESSION_SECRET: secret, EXTERNAL_API_ENABLED: 'true' };
  try {
    const cookie = (await app.fetch(sessionRequest(), env)).headers
      .get('Set-Cookie')!
      .split(';')[0];
    assert.equal((await app.fetch(submission(cookie), env)).status, 200);
    const realDB = store.DB;
    // Fault at the database boundary: commit succeeds but acknowledgement is lost.
    const ambiguous: Database = {
      batch: (statements) => realDB.batch(statements),
      prepare(sql) {
        let stmt = realDB.prepare(sql);
        if (!sql.startsWith('INSERT INTO reservations')) return stmt;
        return {
          bind(...values: unknown[]) {
            stmt = stmt.bind(...values);
            return this;
          },
          async first() {
            await stmt.first();
            throw new Error('lost commit acknowledgement');
          },
          run: () => stmt.run(),
        };
      },
    };
    const submissionId = crypto.randomUUID();
    assert.equal(
      (await app.fetch(submission(cookie, submissionId), { ...env, DB: ambiguous })).status,
      503,
    );
    assert.equal(calls, 1);
    await store.runtime.dispose();
    store = await database(directory);
    env = { ...env, DB: store.DB };
    assert.equal((await app.fetch(submission(cookie, submissionId), env)).status, 409);
    assert.equal((await app.fetch(submission(cookie), env)).status, 429);
    assert.equal(calls, 1);
  } finally {
    await store.runtime.dispose();
    assert.ok(resolve(directory).startsWith(resolve(tmpdir()) + '\\'));
    rmSync(directory, { recursive: true, force: true });
  }
});

test('kill-switch activation during reservation prevents undispatched work and preserves its charge', async () => {
  const { runtime, DB } = await database();
  let calls = 0;
  const limits = {
    global: { minute: 1, day: 1, month: 1 },
    session: { minute: 1, day: 1, month: 1 },
  };
  const app = createWorker({
    providers: {
      'quota-fixture': {
        pool: 'fixture',
        budgets: { requests: limits },
        validate: (input) => input,
        units: () => ({ requests: 1 }),
        dispatch: async () => {
          calls++;
          return {};
        },
      },
    },
  });
  const env = { DB, SESSION_SECRET: secret, EXTERNAL_API_ENABLED: 'true' };
  try {
    const cookie = (await app.fetch(sessionRequest(), env)).headers
      .get('Set-Cookie')!
      .split(';')[0];
    await DB.exec(
      "CREATE TRIGGER test_stop AFTER INSERT ON reservations BEGIN UPDATE app_settings SET value='false' WHERE key='external_api_enabled'; END;",
    );
    assert.equal((await app.fetch(submission(cookie), env)).status, 503);
    assert.equal(calls, 0);
    await DB.exec('DROP TRIGGER test_stop;');
    await DB.prepare("UPDATE app_settings SET value='true' WHERE key='external_api_enabled'").run();
    assert.equal((await app.fetch(submission(cookie), env)).status, 429);
    assert.equal(calls, 0);
  } finally {
    await runtime.dispose();
  }
});

test('rolling daily budgets do not reset at UTC midnight', async () => {
  const { runtime, DB } = await database();
  let now = Date.UTC(2026, 10, 28, 23, 59);
  let calls = 0;
  const limits = {
    global: { minute: 5, day: 5, month: 5, rollingDay: 1 },
    session: { minute: 5, day: 5, month: 5, rollingDay: 1 },
  };
  const app = createWorker({
    now: () => now,
    providers: {
      'quota-fixture': {
        pool: 'fixture',
        budgets: { requests: limits },
        validate: (input) => input,
        units: () => ({ requests: 1 }),
        dispatch: async () => {
          calls++;
          return {};
        },
      },
    },
  });
  const env = { DB, SESSION_SECRET: secret, EXTERNAL_API_ENABLED: 'true' };
  try {
    const cookie = (await app.fetch(sessionRequest(), env)).headers
      .get('Set-Cookie')!
      .split(';')[0];
    assert.equal((await app.fetch(submission(cookie), env)).status, 200);
    now += 120000;
    assert.equal((await app.fetch(submission(cookie), env)).status, 429);
    assert.equal(calls, 1);
  } finally {
    await runtime.dispose();
  }
});

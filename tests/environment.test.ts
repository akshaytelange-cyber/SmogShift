import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { createWorker } from '../src/worker.ts';
import { createForecastProvider } from '../src/server/environment.ts';

const origin = 'https://smogshift.test';
const secret = 'fixture-session-secret-with-at-least-32-characters';
const raw = {
  latitude: 19.2,
  longitude: 72.8,
  utc_offset_seconds: 0,
  hourly_units: { time: 'unixtime', pm2_5: 'μg/m³' },
  hourly: { time: [1795824000, 1795827600, 1795831200], pm2_5: [25.4, null, 31.2] },
};
test('guarded forecast separates modeled regional evidence from unavailable station observations and caches by locality', async () => {
  const runtime = new Miniflare(
    convertV4MiniflareOptions({
      workers: [
        {
          modules: true,
          script: 'export default {fetch(){return new Response("test");}}',
          compatibilityDate: '2026-11-28',
          d1Databases: ['DB'],
        },
      ],
    }),
  );
  try {
    const DB = await runtime.getD1Database('DB');
    for (const name of ['0001-foundation.sql', '0002-reservations.sql', '0003-source-cache.sql'])
      await DB.exec(readFileSync(`migrations/${name}`, 'utf8').replaceAll('\n', ' '));
    await DB.prepare("UPDATE app_settings SET value='true' WHERE key='external_api_enabled'").run();
    let calls = 0;
    let now = Date.UTC(2026, 10, 28, 0, 30);
    const transport: typeof fetch = async (input, init) => {
      assert.equal(init?.redirect, 'manual'); // workerd rejects the browser-only "error" mode
      const url = new URL(String(input));
      assert.equal(url.hostname, 'air-quality-api.open-meteo.com');
      assert.equal(url.searchParams.get('domains'), 'cams_global');
      calls++;
      return Response.json(raw);
    };
    const app = createWorker({
      now: () => now,
      providers: { air: createForecastProvider({ transport, now: () => now }) },
    });
    const env = { DB, SESSION_SECRET: secret, EXTERNAL_API_ENABLED: 'true' };
    const session = await app.fetch(
      new Request(`${origin}/api/session`, { method: 'POST', headers: { Origin: origin } }),
      env,
    );
    let cookie = session.headers.get('Set-Cookie')!.split(';')[0];
    const request = (locality = 'bandra-west') =>
      new Request(`${origin}/api/air`, {
        method: 'POST',
        headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionId: crypto.randomUUID(), input: { locality } }),
      });
    const response = await app.fetch(request(), env);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.result.observation.status, 'unavailable');
    assert.equal(body.result.forecast.metric, 'pm2_5');
    assert.equal(body.result.forecast.unit, 'µg/m³');
    assert.equal(body.result.forecast.spatialResolutionKm, 45);
    assert.equal(body.result.forecast.planningWindowsAvailable, true);
    assert.equal(body.result.forecast.samples[0].value, 25.4);
    assert.equal(body.result.forecast.samples[1].value, null);
    assert.equal((await app.fetch(request(), env)).status, 200);
    assert.equal(calls, 1);
    assert.equal((await app.fetch(request('dadar'), env)).status, 200);
    assert.equal(calls, 2);
    now += 4 * 3_600_000;
    const stale = await app.fetch(request(), { ...env, EXTERNAL_API_ENABLED: 'false' });
    assert.equal((await stale.json()).result.forecast.status, 'stale');
    assert.equal(calls, 2);
    const failedRefresh = await app.fetch(request(), env);
    assert.equal((await failedRefresh.json()).result.forecast.status, 'stale');
    assert.equal(calls, 3);
    now += 24 * 3_600_000;
    cookie = (
      await app.fetch(
        new Request(`${origin}/api/session`, { method: 'POST', headers: { Origin: origin } }),
        env,
      )
    ).headers
      .get('Set-Cookie')!
      .split(';')[0];
    await app.scheduled({}, env);
    assert.equal(
      (await app.fetch(request(), { ...env, EXTERNAL_API_ENABLED: 'false' })).status,
      503,
    );
    assert.equal(calls, 3);
  } finally {
    await runtime.dispose();
  }
});

test('malformed units, negative data, broken timestamps and oversized sources fail without retry', async () => {
  const runtime = new Miniflare(
    convertV4MiniflareOptions({
      workers: [
        {
          modules: true,
          script: 'export default {fetch(){return new Response("test");}}',
          compatibilityDate: '2026-11-28',
          d1Databases: ['DB'],
        },
      ],
    }),
  );
  try {
    const DB = await runtime.getD1Database('DB');
    for (const name of ['0001-foundation.sql', '0002-reservations.sql', '0003-source-cache.sql'])
      await DB.exec(readFileSync(`migrations/${name}`, 'utf8').replaceAll('\n', ' '));
    await DB.prepare("UPDATE app_settings SET value='true' WHERE key='external_api_enabled'").run();
    let now = Date.UTC(2026, 10, 28, 0, 30);
    let calls = 0;
    const fixtures = [
      { ...raw, hourly_units: { time: 'unixtime', pm2_5: 'index' } },
      { ...raw, hourly: { ...raw.hourly, pm2_5: [-1, 2, 3] } },
      { ...raw, hourly: { ...raw.hourly, time: [1795824000, 1795824000, 1795831200] } },
      { ...raw, latitude: 19.99, longitude: 73.99 },
    ];
    const app = createWorker({
      now: () => now,
      providers: {
        air: createForecastProvider({
          now: () => now,
          transport: async () => {
            const index = calls++;
            return index < fixtures.length
              ? Response.json(fixtures[index])
              : new Response('x'.repeat(70_000));
          },
        }),
      },
    });
    const env = { DB, SESSION_SECRET: secret, EXTERNAL_API_ENABLED: 'true' };
    const cookie = (
      await app.fetch(
        new Request(`${origin}/api/session`, { method: 'POST', headers: { Origin: origin } }),
        env,
      )
    ).headers
      .get('Set-Cookie')!
      .split(';')[0];
    const request = (locality = 'bandra-west') =>
      new Request(`${origin}/api/air`, {
        method: 'POST',
        headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionId: crypto.randomUUID(), input: { locality } }),
      });
    assert.equal((await app.fetch(request('unknown'), env)).status, 400);
    assert.equal(calls, 0);
    for (let i = 0; i < 5; i++) {
      const response = await app.fetch(request(), env);
      assert.equal(response.status, 503);
      assert.deepEqual(await response.json(), { status: 503, outcome: 'unavailable' });
      now += 61_000;
    }
    assert.equal(calls, 5);
    assert.equal((await app.fetch(request(), env)).status, 429);
    assert.equal(calls, 5);
  } finally {
    await runtime.dispose();
  }
});

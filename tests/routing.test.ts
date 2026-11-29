import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { createWorker } from '../src/worker.ts';
import { createRoutingProvider } from '../src/server/routing.ts';

test('Matrix reserves elements, maps null cells to known IDs and disabled routing gives truthful Maps fallback', async () => {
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
    for (const file of ['0001-foundation.sql', '0002-reservations.sql', '0003-source-cache.sql'])
      await DB.exec(readFileSync(`migrations/${file}`, 'utf8').replaceAll('\n', ' '));
    await DB.prepare("UPDATE app_settings SET value='true' WHERE key='external_api_enabled'").run();
    let calls = 0;
    const caps = {
      global: { minute: 5, day: 5, month: 5 },
      session: { minute: 5, day: 5, month: 5 },
    };
    const app = createWorker({
      providers: {
        routes: createRoutingProvider({
          accountingVerified: true,
          budgets: {
            requests: caps,
            elements: {
              global: { minute: 2, day: 2, month: 2 },
              session: { minute: 2, day: 2, month: 2 },
            },
          },
          async matrix(request) {
            assert.deepEqual(request.sources, ['0']);
            assert.deepEqual(request.destinations, ['1', '2']);
            assert.equal(request.locations.length, 3);
            assert.equal(request.units, 'm');
            calls++;
            return { distances: [[1200, null]], durations: [[900, null]] };
          },
        }),
      },
    });
    const origin = 'https://smogshift.test';
    const env = {
      DB,
      SESSION_SECRET: 'fixture-only-session-secret-with-32-characters',
      EXTERNAL_API_ENABLED: 'true',
    };
    const cookie = (
      await app.fetch(
        new Request(`${origin}/api/session`, { method: 'POST', headers: { Origin: origin } }),
        env,
      )
    ).headers
      .get('Set-Cookie')!
      .split(';')[0];
    const input = {
      origin: { latitude: 19.06, longitude: 72.83 },
      mode: 'walking',
      destinationIds: ['osm/way/31144254', 'osm/way/192598441'],
    };
    const request = (value: unknown = input) =>
      new Request(`${origin}/api/routes`, {
        method: 'POST',
        headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionId: crypto.randomUUID(), input: value }),
      });
    const response = await app.fetch(request(), env);
    assert.equal(response.status, 200);
    const result = (await response.json()).result;
    assert.equal(result[0].id, 'osm/way/31144254');
    assert.equal(result[0].route.distanceKm, 1.2);
    assert.equal(result[0].route.durationMinutes, 15);
    assert.equal(result[1].id, 'osm/way/192598441');
    assert.equal(result[1].route.status, 'unavailable');
    assert.equal(result[1].route.durationMinutes, null);
    assert.match(result[1].mapsUrl, /travelmode=walking/);
    assert.equal(calls, 1);
    const limited = await app.fetch(request(), env);
    assert.equal((await limited.json()).outcome, 'partial');
    assert.equal(calls, 1);
    const disabled = await createWorker().fetch(request(), env);
    const fallback = await disabled.json();
    assert.equal(fallback.outcome, 'partial');
    assert.equal(fallback.result[0].route.status, 'unavailable');
    assert.equal(calls, 1);
    assert.equal(
      (
        await app.fetch(
          request({
            ...input,
            destinationIds: [
              ...input.destinationIds,
              ...input.destinationIds,
              ...input.destinationIds,
            ],
          }),
          env,
        )
      ).status,
      400,
    );
    assert.equal(
      (await app.fetch(request({ ...input, destinationIds: ['unknown'] }), env)).status,
      400,
    );
    const five = [
      'osm/way/31144254',
      'osm/way/192598441',
      'osm/way/202917754',
      'osm/way/39490158',
      'osm/way/151355179',
    ];
    const max = await createWorker().fetch(
      request({ ...input, mode: 'driving', destinationIds: five }),
      env,
    );
    const maxBody = await max.json();
    assert.equal(maxBody.result.length, 5);
    assert.ok(
      maxBody.result.every(
        (entry: { mapsUrl: string }) =>
          new URL(entry.mapsUrl).searchParams.get('travelmode') === 'driving',
      ),
    );
    assert.equal(
      (await app.fetch(request({ ...input, destinationIds: [...five, 'osm/way/113711205'] }), env))
        .status,
      400,
    );
  } finally {
    await runtime.dispose();
  }
});

test('malformed and failed Matrix replies never shift IDs or invent route times', async () => {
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
    for (const file of ['0001-foundation.sql', '0002-reservations.sql', '0003-source-cache.sql'])
      await DB.exec(readFileSync(`migrations/${file}`, 'utf8').replaceAll('\n', ' '));
    await DB.prepare("UPDATE app_settings SET value='true' WHERE key='external_api_enabled'").run();
    const caps = {
      global: { minute: 20, day: 20, month: 20 },
      session: { minute: 20, day: 20, month: 20 },
    };
    let calls = 0;
    const app = createWorker({
      providers: {
        routes: createRoutingProvider({
          accountingVerified: true,
          budgets: { requests: caps, elements: caps },
          async matrix() {
            calls++;
            if (calls === 1) return { distances: [[100]], durations: [[60, 70]] };
            if (calls === 2) throw new Error('transport timeout');
            return { distances: [[-1, 1000]], durations: [[60, null]] };
          },
        }),
      },
    });
    const origin = 'https://smogshift.test';
    const env = {
      DB,
      SESSION_SECRET: 'fixture-only-session-secret-with-32-characters',
      EXTERNAL_API_ENABLED: 'true',
    };
    const cookie = (
      await app.fetch(
        new Request(`${origin}/api/session`, { method: 'POST', headers: { Origin: origin } }),
        env,
      )
    ).headers
      .get('Set-Cookie')!
      .split(';')[0];
    for (let i = 0; i < 3; i++) {
      const response = await app.fetch(
        new Request(`${origin}/api/routes`, {
          method: 'POST',
          headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            submissionId: crypto.randomUUID(),
            input: {
              origin: { latitude: 19.06, longitude: 72.83 },
              mode: 'walking',
              destinationIds: ['osm/way/31144254', 'osm/way/192598441'],
            },
          }),
        }),
        env,
      );
      const body = await response.json();
      assert.equal(body.outcome, 'partial');
      assert.deepEqual(
        body.result.map((entry: { id: string; route: { durationMinutes: unknown } }) => [
          entry.id,
          entry.route.durationMinutes,
        ]),
        [
          ['osm/way/31144254', null],
          ['osm/way/192598441', null],
        ],
      );
    }
    assert.equal(calls, 3);
  } finally {
    await runtime.dispose();
  }
});

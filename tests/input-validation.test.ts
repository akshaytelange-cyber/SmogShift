import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { createWorker } from '../src/worker.ts';
import { createForecastProvider } from '../src/server/environment.ts';
import { homeInput } from '../src/server/home-advisor.ts';
import { outdoorInput } from '../src/server/outdoor.ts';
import { communityInput } from '../src/server/community.ts';

// Values that become a valid option name when coerced with String() but are not strings.
const disguised = (option: string) => [[option], { toString: () => option }];

test('choice fields accept only exact string options, never values that coerce to one', () => {
  const now = Date.UTC(2026, 10, 29, 3);
  for (const activity of disguised('cooking')) {
    assert.throws(() => homeInput({ activity }), /Invalid activity/);
  }
  for (const activity of disguised('walking')) {
    assert.throws(
      () => outdoorInput({ locality: 'dadar', activity }, now),
      /location and activity/,
    );
  }
  for (const mode of disguised('walking')) {
    assert.throws(
      () => outdoorInput({ locality: 'dadar', activity: 'jogging', mode }, now),
      /Invalid mode/,
    );
  }
  for (const role of disguised('driver')) {
    assert.throws(
      () => communityInput({ scenario: 'vehicle-idling', description: 'Idling bus', role }),
      /Invalid Community input/,
    );
  }

  assert.equal(homeInput({ activity: 'cooking' }).activity, 'cooking');
  const outing = outdoorInput({ locality: 'dadar', activity: 'walking', mode: 'driving' }, now);
  assert.deepEqual([outing.activity, outing.mode], ['walking', 'driving']);
  assert.equal(outdoorInput({ locality: 'dadar', activity: 'sports' }, now).mode, 'walking');
  const report = communityInput({
    scenario: 'vehicle-idling',
    description: 'Idling bus',
    role: 'driver',
  });
  assert.equal(report.role, 'driver');
  assert.equal(
    communityInput({ scenario: 'vehicle-idling', description: 'Idling bus' }).role,
    null,
  );
});

test('malformed choice values are rejected before quota reservation or any provider dispatch', async () => {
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
      await DB.exec(readFileSync('migrations/' + file, 'utf8').replaceAll('\n', ' '));
    await DB.prepare("UPDATE app_settings SET value='true' WHERE key='external_api_enabled'").run();
    let now = Date.UTC(2026, 10, 29, 3);
    let geminiCalls = 0;
    let airCalls = 0;
    const air = createForecastProvider({
      now: () => now,
      transport: async () => {
        airCalls++;
        return Response.json({
          latitude: 19.1,
          longitude: 72.8,
          utc_offset_seconds: 0,
          hourly_units: { time: 'unixtime', pm2_5: 'µg/m³' },
          hourly: {
            time: Array.from({ length: 25 }, (_, i) => now / 1000 + i * 3600),
            pm2_5: Array.from({ length: 25 }, () => 30),
          },
        });
      },
    });
    const app = createWorker({
      now: () => now,
      providers: { air },
      gemini: {
        model: 'gemini-3.5-flash-lite',
        apiKey: 'fixture-only',
        prepare: () => {
          throw new Error('Consumer owns prompt');
        },
        transport: async (url) => {
          geminiCalls++;
          if (String(url).endsWith(':countTokens')) return Response.json({ totalTokens: 400 });
          throw new Error('Synthetic generation failure: fall back to reviewed guidance');
        },
      },
    });
    const origin = 'https://smogshift.test';
    const env = {
      DB,
      SESSION_SECRET: 'input-validation-fixture-secret-at-least-32-characters',
      EXTERNAL_API_ENABLED: 'true',
    };
    const cookie = (
      await app.fetch(
        new Request(origin + '/api/session', { method: 'POST', headers: { Origin: origin } }),
        env,
      )
    ).headers
      .get('Set-Cookie')!
      .split(';')[0];
    const send = (action: string, input: unknown) =>
      app.fetch(
        new Request(origin + '/api/' + action, {
          method: 'POST',
          headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' },
          body: JSON.stringify({ submissionId: crypto.randomUUID(), input }),
        }),
        env,
      );
    const reservations = async () =>
      (await DB.prepare('SELECT count(*) as total FROM reservations').first<{ total: number }>())
        ?.total;

    const malformed: [string, unknown][] = [
      ['home-advice', { activity: ['cooking'] }],
      ['outdoor', { locality: 'dadar', activity: ['walking'] }],
      ['outdoor', { locality: 'dadar', activity: 'walking', mode: ['walking'] }],
      ['community', { scenario: 'vehicle-idling', description: 'Idling bus', role: ['driver'] }],
    ];
    for (const [action, input] of malformed) {
      assert.equal((await send(action, input)).status, 400, `${action} ${JSON.stringify(input)}`);
    }
    assert.equal(geminiCalls, 0);
    assert.equal(airCalls, 0);
    assert.equal(await reservations(), 0);

    // Valid inputs still reach the counted path. Time advances past the per-session limits.
    const valid: [string, unknown][] = [
      ['home-advice', { activity: 'cooking' }],
      ['outdoor', { locality: 'dadar', activity: 'walking', mode: 'walking' }],
      ['community', { scenario: 'vehicle-idling', description: 'Idling bus', role: 'driver' }],
    ];
    for (const [action, input] of valid) {
      const before: number = geminiCalls;
      const response = await send(action, input);
      assert.equal(response.status, 200, action);
      assert.equal((await response.json()).result.generation, 'general-guidance');
      assert.ok(geminiCalls > before, `${action} reached the counted Gemini path`);
      now += 2 * 3_600_000;
    }
    assert.ok(((await reservations()) ?? 0) > 0);
  } finally {
    await runtime.dispose();
  }
});

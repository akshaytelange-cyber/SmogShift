import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { createWorker } from '../src/worker.ts';
import { createForecastProvider } from '../src/server/environment.ts';

test('Outdoor counted prompts explain selected-mode emissions separately from exposure without changing preferences or precautions', async () => {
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
    const now = Date.UTC(2026, 10, 29, 3),
      prompts: Record<string, unknown>[] = [],
      counted: Record<string, unknown>[] = [];
    let calls = 0;
    const air = createForecastProvider({
      now: () => now,
      transport: async () =>
        Response.json({
          latitude: 19.1,
          longitude: 72.8,
          utc_offset_seconds: 0,
          hourly_units: { time: 'unixtime', pm2_5: 'µg/m³' },
          hourly: {
            time: Array.from({ length: 25 }, (_, i) => now / 1000 + i * 3600),
            pm2_5: Array.from({ length: 25 }, (_, i) => (i < 6 ? 60 : 30)),
          },
        }),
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
        transport: async (url, init) => {
          calls++;
          const body = JSON.parse(String(init?.body));
          if (String(url).endsWith(':countTokens')) {
            counted.push(body.generateContentRequest);
            return Response.json({ totalTokens: 700 });
          }
          const task = JSON.parse(body.contents[0].parts[0].text);
          const { model, ...expected } = counted.at(-1)!;
          assert.equal(model, 'models/gemini-3.5-flash-lite');
          assert.deepEqual(body, expected);
          prompts.push(task.untrustedContext);
          assert.equal(task.feature, 'outdoor');
          assert.deepEqual(task.responseSchema.required, ['feature', 'actionIds', 'explanation']);
          return Response.json({
            candidates: [
              {
                finishReason: 'STOP',
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        feature: 'outdoor',
                        actionIds: ['option-a'],
                        explanation:
                          'Synthetic fixture: respect the selected mode and confirm access without inferring route exposure.',
                      }),
                    },
                  ],
                },
              },
            ],
            usageMetadata: {
              promptTokenCount: 700,
              candidatesTokenCount: 30,
              totalTokenCount: 730,
            },
          });
        },
      },
    });
    const origin = 'https://smogshift.test',
      env = {
        DB,
        SESSION_SECRET: 'travel-impact-fixture-secret-at-least-32-characters',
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
    const base = {
      activity: 'walking',
      locality: 'bandra-west',
      radiusKm: 5,
      start: new Date(now).toISOString(),
      end: new Date(now + 12 * 3_600_000).toISOString(),
    };
    const send = async (mode: string) =>
      (
        await (
          await app.fetch(
            new Request(origin + '/api/outdoor', {
              method: 'POST',
              headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' },
              body: JSON.stringify({ submissionId: crypto.randomUUID(), input: { ...base, mode } }),
            }),
            env,
          )
        ).json()
      ).result;
    const walking = await send('walking'),
      driving = await send('driving');
    assert.equal(walking.generation, 'ai');
    assert.equal(driving.generation, 'ai');
    assert.equal(calls, 4, 'two separately counted request pairs, no retries');
    for (const [index, result] of [walking, driving].entries()) {
      const prompt = prompts[index] as {
        input: { activity: string; mode: string; radius: string };
        travelImpact: {
          pollutionGeneration: string;
          personalExposure: string;
          suitability: string;
        };
        instruction: string;
        precautions: unknown[];
      };
      assert.deepEqual(result.input, { ...base, mode: index === 0 ? 'walking' : 'driving' });
      assert.deepEqual(prompt.input, {
        activity: 'walking',
        mode: result.input.mode,
        radius: 'wide',
      });
      assert.ok(prompt.travelImpact, 'reviewed impact reaches the generation prompt');
      assert.match(
        prompt.travelImpact.personalExposure,
        /does not establish lower personal exposure or safe travel/i,
      );
      assert.match(
        prompt.travelImpact.suitability,
        /mobility needs, route distance and route exposure are unknown/i,
      );
      assert.match(
        prompt.travelImpact.suitability,
        /straight-line proximity is not route distance/i,
      );
      assert.match(prompt.instruction, /do not recommend switching to walking/i);
      assert.match(prompt.instruction, /do not quantify emissions savings/i);
      assert.match(prompt.instruction, /never claim a place has cleaner air/i);
      assert.doesNotMatch(JSON.stringify(prompt), /\p{N}/u);
      assert.deepEqual(prompt.precautions, [
        {
          id: 'outdoor-options',
          title: 'Consider a shorter outing, postponement or an appropriate indoor activity',
        },
      ]);
      assert.equal(
        result.precautions.actions[0].condition,
        'Indoor spaces are not automatically cleaner or accessible. Avoid assuming safety from any air-quality number; consider heat and necessary ventilation.',
      );
      assert.equal('travelImpact' in result, false, 'response contract stays unchanged');
    }
    const walkingImpact = (prompts[0].travelImpact as { pollutionGeneration: string })
      .pollutionGeneration;
    const drivingImpact = (prompts[1].travelImpact as { pollutionGeneration: string })
      .pollutionGeneration;
    assert.match(walkingImpact, /walking itself produces no vehicle exhaust/i);
    assert.match(drivingImpact, /combustion-powered driving produces exhaust/i);
    assert.match(drivingImpact, /power source is unknown/i);
    assert.deepEqual(walking.precautions, driving.precautions);
    assert.deepEqual(walking.window, driving.window);
    assert.deepEqual(
      walking.destinations.map((p: { id: string }) => p.id),
      driving.destinations.map((p: { id: string }) => p.id),
    );
    assert.ok(
      walking.destinations.every((p: { mapsUrl: string }) =>
        p.mapsUrl.endsWith('travelmode=walking'),
      ),
    );
    assert.ok(
      driving.destinations.every((p: { mapsUrl: string }) =>
        p.mapsUrl.endsWith('travelmode=driving'),
      ),
    );
  } finally {
    await runtime.dispose();
  }
});

test('Outdoor keeps an accepted start time when forecast retrieval advances the validation clock', async () => {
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
    let now = Date.UTC(2026, 10, 29, 4, 0, 59),
      calls = 0;
    const start = new Date(now - 59_000).toISOString();
    const app = createWorker({
      now: () => now,
      providers: {
        air: createForecastProvider({
          now: () => now,
          transport: async () => {
            calls++;
            now += 2_000;
            const time = Array.from(
              { length: 25 },
              (_, index) => Date.UTC(2026, 10, 29, 4) / 1000 + index * 3600,
            );
            return Response.json({
              latitude: 19.1,
              longitude: 72.8,
              utc_offset_seconds: 0,
              hourly_units: { time: 'unixtime', pm2_5: 'µg/m³' },
              hourly: { time, pm2_5: time.map(() => 30) },
            });
          },
        }),
      },
    });
    const origin = 'https://smogshift.test',
      env = {
        DB,
        SESSION_SECRET: 'outdoor-clock-fixture-secret-at-least-32-characters',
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
    const response = await app.fetch(
      new Request(origin + '/api/outdoor', {
        method: 'POST',
        headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionId: crypto.randomUUID(),
          input: { locality: 'bandra-west', activity: 'walking', start },
        }),
      }),
      env,
    );
    assert.equal(response.status, 200);
    const { result } = await response.json();
    assert.equal(result.input.start, start);
    assert.equal(result.environment.status, 'available');
    assert.ok(result.destinations.length);
    assert.equal(calls, 1);
  } finally {
    await runtime.dispose();
  }
});
test('Home and Outdoor use guarded server evidence, equipment and immutable ranks; malicious model facts fall back', async () => {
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
    let now = Date.UTC(2026, 10, 28, 1, 30),
      airCalls = 0,
      modelCalls = 0,
      malicious = false;
    const contexts: Record<string, unknown>[] = [];
    const air = createForecastProvider({
      now: () => now,
      transport: async () => {
        airCalls++;
        now += 50;
        const start = Math.floor(now / 3_600_000) * 3600;
        return Response.json({
          latitude: 19.1,
          longitude: 72.8,
          utc_offset_seconds: 0,
          hourly_units: { time: 'unixtime', pm2_5: 'µg/m³' },
          hourly: { time: [start, start + 3600, start + 7200], pm2_5: [20, 30, 40] },
        });
      },
    });
    let counted: Record<string, unknown>;
    const app = createWorker({
      now: () => now,
      providers: { air },
      gemini: {
        model: 'gemini-3.5-flash-lite',
        apiKey: 'fixture-only',
        prepare: () => {
          throw new Error('Consumer owns preparation');
        },
        transport: async (url, init) => {
          modelCalls++;
          const body = JSON.parse(String(init?.body));
          if (String(url).endsWith(':countTokens')) {
            counted = body.generateContentRequest;
            return Response.json({ totalTokens: 400 });
          }
          const { model, ...expected } = counted;
          assert.equal(model, 'models/gemini-3.5-flash-lite');
          assert.deepEqual(body, expected);
          const task = JSON.parse(JSON.parse(String(init?.body)).contents[0].parts[0].text);
          contexts.push(task.untrustedContext);
          return Response.json({
            candidates: [
              {
                finishReason: 'STOP',
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        feature: task.feature,
                        actionIds: [task.approvedActionIds[0]],
                        explanation: malicious
                          ? 'The park is pollution free and always open.'
                          : 'Use the reviewed option conditionally and confirm local circumstances.',
                      }),
                    },
                  ],
                },
              },
            ],
            usageMetadata: {
              promptTokenCount: 400,
              candidatesTokenCount: 30,
              totalTokenCount: 430,
            },
          });
        },
      },
    });
    const origin = 'https://smogshift.test',
      env = {
        DB,
        SESSION_SECRET: 'journey-test-secret-with-at-least-32-characters',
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
    assert.equal(
      (await send('home-advice', { activity: 'cooking', locality: 'invalid' })).status,
      400,
    );
    assert.equal(airCalls, 0);
    assert.equal(modelCalls, 0);
    const first = (
      await (
        await send('home-advice', {
          activity: 'cooking',
          locality: 'bandra-west',
          equipment: ['outdoor-exhaust'],
        })
      ).json()
    ).result;
    assert.equal(first.generation, 'ai');
    assert.equal(first.environment.status, 'available');
    assert.equal(first.environment.sample.value, 30);
    assert.ok(
      first.guidance.actions.some((action: { id: string }) => action.id === 'cooking-exhaust'),
    );
    assert.deepEqual(contexts[0].equipment, ['outdoor-exhaust']);
    assert.equal((contexts[0].environment as { status: string }).status, 'available');
    now += 3_600_001;
    const second = (
      await (await send('home-advice', { activity: 'cooking', locality: 'bandra-west' })).json()
    ).result;
    assert.equal(second.input.equipment, null);
    assert.ok(
      !second.guidance.actions.some((action: { id: string }) => action.id === 'cooking-exhaust'),
    );
    assert.equal(airCalls, 1);
    now += 3_600_001;
    malicious = true;
    const outdoor = (
      await (
        await send('outdoor', { activity: 'walking', locality: 'bandra-west', radiusKm: 5 })
      ).json()
    ).result;
    assert.equal(outdoor.generation, 'general-guidance');
    assert.ok(outdoor.destinations.length > 0);
    assert.equal(outdoor.window.kind, 'unavailable');
    const ids = outdoor.destinations.map((item: { id: string }) => item.id);
    await DB.prepare(
      "UPDATE app_settings SET value='false' WHERE key='external_api_enabled'",
    ).run();
    const fallback = (
      await (
        await send('outdoor', { activity: 'walking', locality: 'bandra-west', radiusKm: 5 })
      ).json()
    ).result;
    assert.deepEqual(
      fallback.destinations.map((item: { id: string }) => item.id),
      ids,
    );
    assert.equal(airCalls, 1);
    now += 2 * 3_600_000;
    const stale = (
      await (await send('home-advice', { activity: 'airing-out', locality: 'bandra-west' })).json()
    ).result;
    assert.equal(stale.environment.status, 'stale');
    assert.equal(stale.environment.sample, undefined);
    assert.equal(airCalls, 1);
  } finally {
    await runtime.dispose();
  }
});

test('fresh model-step evidence yields a comparative Outdoor window and conditional Home airing window, with digit-free AI facts', async () => {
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
    const now = Date.UTC(2026, 10, 28, 9);
    const captured: Record<string, unknown>[] = [];
    // Synthetic fixture: model steps 12Z=60, 15Z=30 (20:30 IST), 18Z=50; other hours 45.
    const air = createForecastProvider({
      now: () => now,
      transport: async () => {
        const start = now / 1000;
        const time = Array.from({ length: 25 }, (_, index) => start + index * 3600);
        return Response.json({
          latitude: 19.1,
          longitude: 72.8,
          utc_offset_seconds: 0,
          hourly_units: { time: 'unixtime', pm2_5: 'µg/m³' },
          hourly: {
            time,
            pm2_5: time.map(
              (value) =>
                (({ 12: 60, 15: 30, 18: 50 }) as Record<number, number>)[
                  new Date(value * 1000).getUTCHours()
                ] ?? 45,
            ),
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
          throw new Error('Consumer owns context');
        },
        transport: async (url, init) => {
          if (String(url).endsWith(':countTokens')) return Response.json({ totalTokens: 500 });
          const task = JSON.parse(JSON.parse(String(init?.body)).contents[0].parts[0].text);
          captured.push(task.untrustedContext);
          return Response.json({
            candidates: [
              {
                finishReason: 'STOP',
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        feature: task.feature,
                        actionIds: [task.approvedActionIds[0]],
                        explanation:
                          'Consider the comparatively lower evening period and confirm access.',
                      }),
                    },
                  ],
                },
              },
            ],
            usageMetadata: {
              promptTokenCount: 500,
              candidatesTokenCount: 40,
              totalTokenCount: 540,
            },
          });
        },
      },
    });
    const origin = 'https://smogshift.test',
      env = {
        DB,
        SESSION_SECRET: 'window-fixture-secret-with-at-least-32-characters',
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
    const send = async (action: string, input: unknown) =>
      (
        await (
          await app.fetch(
            new Request(origin + '/api/' + action, {
              method: 'POST',
              headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' },
              body: JSON.stringify({ submissionId: crypto.randomUUID(), input }),
            }),
            env,
          )
        ).json()
      ).result;
    const outdoor = await send('outdoor', {
      activity: 'walking',
      locality: 'bandra-west',
      radiusKm: 5,
    });
    assert.equal(outdoor.window.kind, 'comparative-window');
    assert.equal(outdoor.window.step, '2026-11-28T15:00:00.000Z');
    assert.equal(outdoor.window.lowest, 30);
    assert.equal(outdoor.window.highest, 60);
    const outdoorContext = captured[0] as {
      window: { kind: string; period: string };
      destinations: Record<string, unknown>[];
    };
    assert.deepEqual(outdoorContext.window, {
      kind: 'comparative-window',
      period: 'evening',
      basis: 'regional model time steps; not a park measurement',
    });
    // The output validator rejects any numeral (including µg/m³ and PM2.5), so nothing numeric may be offered for echoing.
    assert.ok(outdoorContext.destinations.length > 0);
    assert.doesNotMatch(JSON.stringify(outdoorContext), /\p{N}/u);
    assert.ok(outdoorContext.destinations.every((place) => typeof place.proximity === 'string'));
    const airing = await send('home-advice', { activity: 'airing-out', locality: 'bandra-west' });
    assert.equal(airing.window.kind, 'comparative-window');
    assert.equal(airing.window.step, '2026-11-28T15:00:00.000Z');
    assert.equal((captured[1] as { window: { period: string } }).window.period, 'evening');
    assert.doesNotMatch(JSON.stringify(captured[1]), /\p{N}/u);
    const cooking = await send('home-advice', { activity: 'cooking', locality: 'bandra-west' });
    assert.equal(cooking.window, undefined);
    const noArea = await send('home-advice', { activity: 'airing-out' });
    assert.equal(noArea.window.kind, 'unavailable');
  } finally {
    await runtime.dispose();
  }
});

test('controlled model fixtures receive material environmental and activity differences and return different grounded plans', async () => {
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
    let now = Date.UTC(2026, 10, 28, 1),
      value = 10,
      airCalls = 0;
    const captured: Record<string, unknown>[] = [];
    // Synthetic shapes: value=10 gives a flat forecast (similar); value=100 gives varied model steps (comparative).
    const air = createForecastProvider({
      now: () => now,
      transport: async () => {
        airCalls++;
        const start = Math.floor(now / 3_600_000) * 3600;
        const time = Array.from({ length: 25 }, (_, index) => start + index * 3600);
        return Response.json({
          latitude: 19.1,
          longitude: 72.8,
          utc_offset_seconds: 0,
          hourly_units: { time: 'unixtime', pm2_5: 'µg/m³' },
          hourly: {
            time,
            pm2_5: time.map((_, index) => (value === 100 ? (index < 6 ? 80 : 40) : value)),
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
          throw new Error('Consumer owns context');
        },
        transport: async (url, init) => {
          if (String(url).endsWith(':countTokens')) return Response.json({ totalTokens: 500 });
          const task = JSON.parse(JSON.parse(String(init?.body)).contents[0].parts[0].text),
            context = task.untrustedContext;
          captured.push(context);
          // Deliberately synthetic, deterministic response selection; not an environmental threshold or live-model claim.
          const home = task.feature === 'home';
          const elevatedFixture = home && context.window?.kind === 'comparative-window';
          const selected = home
            ? elevatedFixture
              ? 'source-control'
              : 'ventilation-context'
            : (task.approvedActionIds.find((id: string) => id.startsWith('option-')) ??
              'outdoor-options');
          if (!home)
            assert.ok(
              context.destinations.every(
                (place: { routeTime: string; proximity: string }) =>
                  place.routeTime === 'unavailable' && place.proximity.includes('straight-line'),
              ),
            );
          return Response.json({
            candidates: [
              {
                finishReason: 'STOP',
                content: {
                  parts: [
                    {
                      text: JSON.stringify({
                        feature: task.feature,
                        actionIds: [selected],
                        explanation: home
                          ? elevatedFixture
                            ? 'Prioritise avoidable indoor sources while preserving necessary ventilation; regional conditions are only qualified context.'
                            : 'Balance fresh air with outdoor conditions and indoor needs; the regional model does not measure your room.'
                          : context.input.activity === 'walking'
                            ? 'Consider the mapped walking option and confirm access.'
                            : 'Confirm the mapped play facilities and access for children.',
                      }),
                    },
                  ],
                },
              },
            ],
            usageMetadata: {
              promptTokenCount: 500,
              candidatesTokenCount: 40,
              totalTokenCount: 540,
            },
          });
        },
      },
    });
    const origin = 'https://smogshift.test',
      env = {
        DB,
        SESSION_SECRET: 'context-fixture-secret-with-at-least-32-characters',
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
    const send = async (action: string, input: unknown) =>
      (
        await (
          await app.fetch(
            new Request(origin + '/api/' + action, {
              method: 'POST',
              headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' },
              body: JSON.stringify({ submissionId: crypto.randomUUID(), input }),
            }),
            env,
          )
        ).json()
      ).result;
    const first = await send('home-advice', {
      activity: 'airing-out',
      locality: 'bandra-west',
      sensitive: true,
    });
    now += 4 * 3_600_000;
    value = 100;
    const second = await send('home-advice', {
      activity: 'airing-out',
      locality: 'bandra-west',
      sensitive: true,
    });
    assert.equal(first.generation, 'ai');
    assert.equal(second.generation, 'ai');
    assert.notDeepEqual(first.ai.content.actionIds, second.ai.content.actionIds);
    assert.notEqual(first.ai.content.explanation, second.ai.content.explanation);
    assert.equal(captured[0].sensitivity, 'extra caution requested');
    assert.equal(captured[0].equipment, 'unknown');
    assert.equal(airCalls, 2);
    now += 3_600_001;
    const walking = await send('outdoor', {
      activity: 'walking',
      locality: 'bandra-west',
      radiusKm: 5,
    });
    now += 3_600_001;
    const play = await send('outdoor', {
      activity: 'children-play',
      locality: 'bandra-west',
      radiusKm: 5,
    });
    assert.equal(walking.generation, 'ai');
    assert.equal(play.generation, 'ai');
    assert.notEqual(walking.ai.content.explanation, play.ai.content.explanation);
    assert.ok(
      walking.destinations.every((place: { activities: string[] }) =>
        place.activities.includes('walking'),
      ),
    );
    assert.ok(
      play.destinations.every((place: { activities: string[] }) =>
        place.activities.includes('children-play'),
      ),
    );
  } finally {
    await runtime.dispose();
  }
});

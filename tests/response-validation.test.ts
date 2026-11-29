import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.ts';
import { requestAdvice } from '../src/client/advice.ts';
import { readAirEvidenceResponse } from '../src/client/responses.ts';
import { createForecastProvider } from '../src/server/environment.ts';

const origin = 'https://smogshift.test';
const env = {
  SESSION_SECRET: 'response-test-private-fixture-at-least-32-characters',
  EXTERNAL_API_ENABLED: 'false',
};
type Action = 'home-advice' | 'community' | 'outdoor';
async function fallback(action: Action, input: unknown) {
  const cookie = (
    await worker.fetch(
      new Request(origin + '/api/session', { method: 'POST', headers: { Origin: origin } }),
      env,
    )
  ).headers
    .get('Set-Cookie')!
    .split(';')[0];
  const response = await worker.fetch(
    new Request(origin + '/api/' + action, {
      method: 'POST',
      headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' },
      body: JSON.stringify({ submissionId: crypto.randomUUID(), input }),
    }),
    env,
  );
  assert.equal(response.status, 200);
  return (await response.json()).result;
}
async function throughClient(action: Action, result: unknown) {
  let calls = 0;
  try {
    return await requestAdvice(action, {}, async () =>
      ++calls === 1 ? Response.json({ status: 'ready' }) : Response.json({ result }),
    );
  } finally {
    assert.equal(calls, 2, 'one session request and one advice request; never retry');
  }
}
const cases: [Action, Record<string, unknown>][] = [
  ['outdoor', { activity: 'walking', locality: 'bandra-west', radiusKm: 5 }],
  ['home-advice', { activity: 'airing-out', locality: 'bandra-west' }],
  ['community', { scenario: 'vehicle-idling', description: 'Example: vehicles wait near pickup.' }],
];
function changed(value: unknown, path: string[], replacement: unknown) {
  const result = structuredClone(value) as Record<string, unknown>;
  let target = result;
  for (const key of path.slice(0, -1)) target = target[key] as Record<string, unknown>;
  target[path.at(-1)!] = replacement;
  return result;
}

test('client response checks preserve actual Worker fallbacks for all fourteen activity and scenario journeys', async () => {
  for (const activity of ['walking', 'jogging', 'children-play', 'sports', 'family-outing']) {
    const result = await fallback('outdoor', { activity, locality: 'bandra-west' });
    assert.deepEqual(await throughClient('outdoor', result), result);
  }
  for (const activity of ['airing-out', 'cooking', 'cleaning', 'purifier', 'general']) {
    const result = await fallback('home-advice', { activity });
    assert.equal(result.input.equipment, null);
    assert.deepEqual(await throughClient('home-advice', result), result);
  }
  for (const scenario of [
    'construction-dust',
    'waste-burning',
    'vehicle-idling',
    'cleaning-dust',
  ]) {
    const result = await fallback('community', {
      scenario,
      description: 'Example report for reviewed guidance.',
    });
    assert.deepEqual(await throughClient('community', result), result);
  }
});

test('all three client boundaries retain valid synthetic AI content and reject incomplete or mistyped model content', async () => {
  for (const [action, input] of cases) {
    const result = await fallback(action, input);
    result.generation = 'ai';
    result.aiStatus = 'complete';
    result.ai = {
      content: {
        feature: action === 'home-advice' ? 'home' : action,
        actionIds: [action === 'outdoor' ? 'outdoor-options' : result.guidance.actions[0].id],
        explanation: 'Synthetic fixture explanation.',
        ...(action === 'community' ? { advisory: 'Synthetic fixture advisory.' } : {}),
      },
    };
    assert.deepEqual(await throughClient(action, result), result);
    for (const [path, value] of [
      [['ai'], undefined],
      [['ai', 'content'], null],
      [['ai', 'content', 'explanation'], {}],
      [['ai', 'content', 'actionIds'], [null]],
      [['ai', 'content', 'feature'], 'unknown'],
    ] as [string[], unknown][]) {
      await assert.rejects(
        throughClient(action, changed(result, path, value)),
        /response was unavailable/,
        action + ': ' + path.join('.'),
      );
    }
    if (action === 'community')
      await assert.rejects(
        throughClient(action, changed(result, ['ai', 'content', 'advisory'], 42)),
        /response was unavailable/,
      );
  }
});

test('all feature response boundaries reject missing properties and malformed nested values gracefully', async () => {
  for (const [action, input] of cases) {
    const result = await fallback(action, input);
    const faults: [string[], unknown][] = [
      [['input'], undefined],
      [['generation'], 'unknown'],
      [['preparedAt'], 'invalid date'],
      [['aiStatus'], {}],
    ];
    const plan = action === 'outdoor' ? 'precautions' : 'guidance';
    faults.push(
      [[plan], null],
      [[plan, 'actions'], {}],
      [[plan, 'actions', '0', 'title'], {}],
      [[plan, 'actions', '0', 'cost'], 'invented'],
      // Arrays that coerce to a valid option with String() must still be rejected.
      [[plan, 'kind'], ['general-guidance']],
    );
    if (action !== 'community') faults.push([['environment', 'status'], ['unavailable']]);
    if (action === 'outdoor')
      faults.push(
        [['destinations'], {}],
        [['destinations', '0', 'hours'], null],
        [['destinations', '0', 'name'], {}],
        [['destinations', '0', 'straightLineKm'], 'nearby'],
        [['destinations', '0', 'mapsUrl'], 'javascript:alert(1)'],
        [['destinations', '0', 'sourceUrl'], 'not a url'],
        [['destinations', '0', 'access'], ['public']],
        [['destinations', '0', 'hours', 'status'], ['unknown']],
        [['window'], null],
      );
    if (action === 'home-advice')
      faults.push(
        [['input', 'equipment'], {}],
        [['input', 'sensitive'], 'yes'],
        [['window', 'reason'], {}],
      );
    if (action === 'community')
      faults.push([['input', 'description'], {}], [['guidance', 'advisory'], {}]);
    else faults.push([['environment'], null], [['environment', 'limitation'], {}]);
    for (const [path, value] of faults)
      await assert.rejects(
        throughClient(action, changed(result, path, value)),
        /response was unavailable/,
        action + ': ' + path.join('.'),
      );
  }
});

test('feature evidence accepts available and stale context, both usable window shapes and an empty Outdoor shortlist', async () => {
  for (const [action, input] of cases.filter(([action]) => action !== 'community')) {
    const result = await fallback(action, input);
    result.environment = {
      status: 'available',
      locality: 'bandra-west',
      limitation: 'Synthetic regional context.',
      source: 'Synthetic fixture',
      retrievedAt: '2026-11-29T03:00:00Z',
      sourceUrl: 'https://example.test/source',
      attributionUrl: 'https://example.test/attribution',
      sample: { time: '2026-11-29T04:00:00Z', value: 20, unit: 'µg/m³' },
    };
    result.window = {
      kind: 'comparative-window',
      step: '2026-11-29T06:00:00Z',
      lowest: 20,
      highest: 40,
      unit: 'µg/m³',
    };
    assert.deepEqual(await throughClient(action, result), result);
    for (const [path, value] of [
      [['environment', 'sample'], null],
      [['environment', 'sample', 'value'], 'twenty'],
      [['environment', 'sourceUrl'], {}],
      [['window', 'step'], 'invalid'],
      [['window', 'lowest'], {}],
    ] as [string[], unknown][])
      await assert.rejects(
        throughClient(action, changed(result, path, value)),
        /response was unavailable/,
      );
    result.environment.status = 'stale';
    delete result.environment.sample;
    result.window = { kind: 'similar', lowest: 20, highest: 21, unit: 'µg/m³' };
    if (action === 'outdoor') result.destinations = [];
    assert.deepEqual(await throughClient(action, result), result);
  }
});

async function airFixture() {
  const now = Date.UTC(2026, 10, 29, 3);
  const provider = createForecastProvider({
    now: () => now,
    transport: async () =>
      Response.json({
        latitude: 19.1,
        longitude: 72.8,
        utc_offset_seconds: 0,
        hourly_units: { time: 'unixtime', pm2_5: 'µg/m³' },
        hourly: { time: [now / 1000, now / 1000 + 3600, now / 1000 + 7200], pm2_5: [20, null, 30] },
      }),
  });
  return {
    result: await provider.dispatch(
      provider.validate({ locality: 'bandra-west' }),
      new AbortController().signal,
    ),
  };
}
test('AirPanel boundary accepts actual provider-shaped available and stale evidence with missing samples', async () => {
  const body = await airFixture();
  assert.deepEqual(readAirEvidenceResponse(body), body.result);
  const stale = changed(body, ['result', 'forecast', 'status'], 'stale');
  assert.deepEqual(readAirEvidenceResponse(stale), stale.result);
});
test('AirPanel rejects malformed HTTP 200 evidence before the previous evidence can be replaced', async () => {
  const body = await airFixture();
  const previous = readAirEvidenceResponse(body);
  for (const [path, value] of [
    [['result'], null],
    [['result', 'forecast'], undefined],
    [['result', 'forecast', 'samples'], {}],
    [['result', 'forecast', 'samples', '0'], null],
    [['result', 'forecast', 'samples', '0', 'time'], 'not a date'],
    [['result', 'forecast', 'samples', '0', 'value'], {}],
    [['result', 'forecast', 'sourceUrl'], 'javascript:alert(1)'],
    [['result', 'forecast', 'model'], {}],
    [['result', 'forecast', 'validUntil'], null],
  ] as [string[], unknown][]) {
    let displayed = previous;
    assert.throws(() => {
      displayed = readAirEvidenceResponse(changed(body, path, value));
    }, /Invalid application response/);
    assert.equal(displayed, previous);
  }
});

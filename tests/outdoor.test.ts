import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.ts';
test('Outdoor validates location and activity, preserves deterministic places and truthful routing fallback without AI', async () => {
  const origin = 'https://smogshift.test',
    env = {
      SESSION_SECRET: 'outdoor-test-secret-with-at-least-32-characters',
      EXTERNAL_API_ENABLED: 'false',
    };
  const cookie = (
    await worker.fetch(
      new Request(origin + '/api/session', { method: 'POST', headers: { Origin: origin } }),
      env,
    )
  ).headers
    .get('Set-Cookie')!
    .split(';')[0];
  const send = (input: unknown) =>
    worker.fetch(
      new Request(origin + '/api/outdoor', {
        method: 'POST',
        headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionId: crypto.randomUUID(), input }),
      }),
      env,
    );
  assert.equal((await send({ activity: 'walking' })).status, 400);
  assert.equal(
    (await send({ locality: 'bandra-west', activity: 'walking', radiusKm: 9 })).status,
    400,
  );
  for (const activity of ['walking', 'jogging', 'children-play', 'sports', 'family-outing']) {
    const response = await send({ locality: 'bandra-west', activity });
    assert.equal(response.status, 200);
    const { result } = await response.json();
    assert.equal(result.generation, 'general-guidance');
    assert.ok(result.precautions.actions.length);
    assert.ok(result.destinations.length <= 5);
    for (const place of result.destinations) {
      assert.ok(place.activities.includes(activity));
      assert.equal(place.route.status, 'unavailable');
      assert.match(place.mapsUrl, /destination=/);
      assert.equal(place.hours.status, 'unknown');
    }
    assert.equal(result.environment.status, 'unavailable');
    assert.equal(result.window.kind, 'unavailable');
  }
});

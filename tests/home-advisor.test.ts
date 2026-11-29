import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/worker.ts';
test('Home activities need no location and disclose unknown equipment when AI is off', async () => {
  const origin = 'https://smogshift.test',
    env = {
      SESSION_SECRET: 'fixture-home-secret-with-at-least-32-characters',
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
  const send = (activity: string) =>
    worker.fetch(
      new Request(origin + '/api/home-advice', {
        method: 'POST',
        headers: { Origin: origin, Cookie: cookie, 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionId: crypto.randomUUID(), input: { activity } }),
      }),
      env,
    );
  assert.equal((await send('unknown')).status, 400);
  for (const activity of ['airing-out', 'cooking', 'cleaning', 'purifier', 'general']) {
    const response = await send(activity);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.result.generation, 'general-guidance');
    assert.ok(Number.isFinite(Date.parse(body.result.preparedAt)));
    assert.equal(body.result.input.equipment, null);
    assert.ok(body.result.guidance.actions.length > 0);
  }
});

test('Home validates optional locality before dispatch and carries server-owned forecast context', async () => {
  const { homeInput, homeGuidance } = await import('../src/server/home-advisor.ts');
  assert.throws(() => homeInput({ activity: 'cooking', locality: 'invented' }));
  const without = homeGuidance({ activity: 'cooking', locality: 'bandra-west' });
  assert.equal(without.input.locality, 'bandra-west');
  assert.equal(without.environment.status, 'unavailable');
});

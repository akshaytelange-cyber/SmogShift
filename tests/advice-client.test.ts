import test from 'node:test';
import assert from 'node:assert/strict';
import { requestAdvice, adviceError } from '../src/client/advice.ts';
test('advice requests keep session failures separate and never submit after a rejected session', async () => {
  let calls = 0;
  const transport: typeof fetch = async () => {
    calls++;
    return Response.json({ status: 'invalid_session' }, { status: 401 });
  };
  await assert.rejects(
    requestAdvice('home-advice', { activity: 'cooking' }, transport),
    /browser session/i,
  );
  assert.equal(calls, 1);
});
test('advice requests explain limits and unavailable responses without exposing internal text', async () => {
  for (const [status, message] of [
    [429, /limit/i],
    [403, /security/i],
    [400, /choices/i],
    [503, /unavailable/i],
  ] as const) {
    let calls = 0;
    await assert.rejects(
      requestAdvice('outdoor', {}, async () =>
        ++calls === 1
          ? Response.json({ status: 'ready' })
          : new Response('private backend details', { status }),
      ),
      message,
    );
  }
  await assert.rejects(
    requestAdvice('community', {}, async () => {
      throw new Error('private network details');
    }),
    /connection/i,
  );
});

test('a malformed successful Outdoor response is rejected before it can replace the previous plan', async () => {
  let calls = 0;
  const transport: typeof fetch = async () =>
    ++calls === 1
      ? Response.json({ status: 'ready' })
      : Response.json({ result: { generation: 'general-guidance' } });
  const previous = { label: 'Previous usable plan' },
    input = { activity: 'walking', locality: 'bandra-west' };
  let displayed: unknown = previous,
    status = '';
  try {
    displayed = await requestAdvice('outdoor', input, transport);
  } catch (error) {
    status = adviceError(error);
  }
  assert.equal(displayed, previous);
  assert.match(status, /response was unavailable.*choices and previous result are kept/i);
  assert.deepEqual(input, { activity: 'walking', locality: 'bandra-west' });
  assert.equal(calls, 2);
});

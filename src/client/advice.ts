import { validateAdviceResult } from './responses.ts';
class AdviceError extends Error {}
function statusError(status: number) {
  const message =
    status === 401
      ? 'Your browser session could not be verified. Keep your edits here and reopen the app at its usual address before trying again.'
      : status === 403
        ? 'A browser security check blocked this request. Use the app’s own address and try again.'
        : status === 429
          ? 'The request limit has been reached. Your choices are kept; try again later.'
          : status === 400
            ? 'Some choices were not accepted. Check your selections and time range, then try again.'
            : 'The advice service is temporarily unavailable. Your choices and previous result are kept; try again later.';
  return new AdviceError(message);
}
export function adviceError(error: unknown) {
  return error instanceof AdviceError
    ? error.message
    : 'The response could not be loaded. Your choices and previous result are kept. Please try again.';
}
export async function requestAdvice<T = unknown>(
  action: 'home-advice' | 'outdoor' | 'community',
  input: unknown,
  transport: typeof fetch = fetch,
): Promise<T> {
  async function send(path: string, init: RequestInit) {
    try {
      return await transport(path, init);
    } catch {
      throw new AdviceError(
        'The connection was interrupted. Your choices and previous result are kept. Check your connection and try again.',
      );
    }
  }
  const session = await send('/api/session', { method: 'POST' });
  if (!session.ok) throw statusError(session.status);
  const response = await send('/api/' + action, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ submissionId: crypto.randomUUID(), input }),
  });
  if (!response.ok) throw statusError(response.status);
  try {
    const body = await response.json();
    validateAdviceResult(action, body?.result);
    return body.result as T;
  } catch {
    throw new AdviceError(
      'The advice response was unavailable. Your choices and previous result are kept; please try again later.',
    );
  }
}

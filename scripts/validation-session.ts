import { readFileSync, writeFileSync } from 'node:fs';
/**
 * Reuses the preserved live-validation session until its own signed expiry. A new session is
 * created only after genuine expiry (the Worker would reject the old cookie anyway); it is never
 * replaced early to gain quota. Never prints the cookie.
 */
export async function validationCookie(createSession: () => Promise<string>, now = Date.now()) {
  const file = '.wrangler/community-validation-cookie';
  let existing = '';
  try {
    existing = readFileSync(file, 'utf8').trim();
  } catch {
    /* first run */
  }
  const expires = Number(existing.split('=')[1]?.split('.')[1]);
  if (existing && Number.isFinite(expires) && expires > now + 60_000) return existing;
  if (existing)
    console.log(
      'Previous validation session expired at ' +
        new Date(expires).toISOString() +
        '; creating its successor.',
    );
  const cookie = await createSession();
  writeFileSync(file, cookie);
  return cookie;
}

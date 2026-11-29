import type { Database } from '../src/env.ts';
/** Read-only validation preflight; the gateway remains the sole dispatch authority. */
export async function hasLivePairHeadroom(DB: Database, cookie: string, now = Date.now()) {
  const sessionId = cookie.split('=')[1]?.split('.')[0];
  if (!sessionId) return false;
  const date = new Date(now),
    month = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1) - 1;
  for (const [start, cap] of [
    [now - 3_600_000, 5],
    [now - 86_400_000, 10],
    [month, 50],
  ]) {
    const row = await DB.prepare(
      "SELECT COALESCE(SUM(json_extract(charge.value,'$.amount')),0) AS used FROM reservations r,json_each(r.charges) charge WHERE r.session_id=? AND r.created_at>? AND json_extract(charge.value,'$.scope')=? AND json_extract(charge.value,'$.unit')='requests'",
    )
      .bind(sessionId, start, 'gemini:' + sessionId)
      .first<{ used: number }>();
    if (!row || Number(row.used) + 2 > cap) return false;
  }
  return true;
}

import type { Env } from '../env.ts';
import { keyedHash } from './session.ts';

type Period = 'minute' | 'hour' | 'day' | 'month' | 'rollingDay';
type Caps = { minute: number; hour?: number; rollingDay?: number; day: number; month: number };
export interface Provider {
  /** Shared quota pool. Only server code selects providers and billable units. */
  pool: string;
  budgets: Record<string, { global: Caps; session: Caps }>;
  validate(input: unknown): unknown;
  units(input: unknown): Record<string, number>;
  dispatch(input: unknown, signal: AbortSignal): Promise<unknown>;
  cache?: {
    key(input: unknown): string;
    freshMs: number;
    validate(value: unknown): unknown;
    stale(value: unknown): unknown;
  };
}
type Charge = { scope: string; unit: string; amount: number };
type Rule = Charge & { start: number; cap: number };

function windowStart(period: Period, now: number) {
  const date = new Date(now);
  if (period === 'minute') return now - 60_000;
  if (period === 'hour') return now - 3_600_000;
  if (period === 'rollingDay') return now - 86_400_000;
  if (period === 'day')
    return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - 1;
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1) - 1;
}

export async function dispatchGuarded(
  env: Env,
  provider: Provider,
  context: {
    sessionId: string;
    action: string;
    submissionId: string;
    ip: string;
    input: unknown;
    now: number;
  },
) {
  if (!env.DB || !env.SESSION_SECRET) return { status: 503, outcome: 'unavailable' };
  let input: unknown;
  let units: Record<string, number>;
  try {
    input = provider.validate(context.input);
    units = provider.units(input);
  } catch {
    return { status: 400, outcome: 'invalid_input' };
  }
  let cached: unknown;
  const cacheKey = provider.cache ? `${provider.pool}:${provider.cache.key(input)}` : null;
  if (provider.cache && cacheKey) {
    try {
      const row = await env.DB.prepare(
        'SELECT created_at,payload FROM source_cache WHERE key=? AND expires_at>?',
      )
        .bind(cacheKey, context.now)
        .first<{ created_at: number; payload: string }>();
      if (row && row.created_at <= context.now) {
        cached = provider.cache.validate(JSON.parse(row.payload));
        if (context.now - row.created_at <= provider.cache.freshMs)
          return { status: 200, outcome: 'complete', result: cached };
      }
    } catch {
      return { status: 503, outcome: 'unavailable' };
    }
  }
  const unavailable = () =>
    cached && provider.cache
      ? { status: 200, outcome: 'partial', result: provider.cache.stale(cached) }
      : { status: 503, outcome: 'unavailable' };
  if (env.EXTERNAL_API_ENABLED !== 'true') return unavailable();
  if (Object.keys(units).sort().join(',') !== Object.keys(provider.budgets).sort().join(','))
    return { status: 503, outcome: 'unavailable' };
  if (units.requests !== 1 || !/^[a-z0-9-]{1,40}$/.test(provider.pool))
    return { status: 503, outcome: 'unavailable' };
  const charges: Charge[] = [];
  const rules: Rule[] = [];
  for (const [unit, amount] of Object.entries(units)) {
    const budgets = provider.budgets[unit];
    if (!budgets || !Number.isSafeInteger(amount) || amount <= 0)
      return { status: 503, outcome: 'unavailable' };
    for (const scope of ['global', 'session'] as const) {
      const bucket = `${provider.pool}:${scope === 'global' ? 'global' : context.sessionId}`;
      const charge = { scope: bucket, unit, amount };
      charges.push(charge);
      const caps = budgets[scope];
      if (
        !caps ||
        !['minute', 'day', 'month'].every(
          (period) =>
            Number.isSafeInteger(caps[period as keyof Caps]) && caps[period as keyof Caps]! > 0,
        )
      )
        return { status: 503, outcome: 'unavailable' };
      for (const [period, cap] of Object.entries(caps)) {
        if (
          !['minute', 'hour', 'day', 'month', 'rollingDay'].includes(period) ||
          !Number.isSafeInteger(cap) ||
          cap <= 0
        )
          return { status: 503, outcome: 'unavailable' };
        rules.push({ ...charge, start: windowStart(period as Period, context.now), cap });
      }
    }
  }
  const ipBucket = await keyedHash(env.SESSION_SECRET, `ip:${context.ip}`);
  const id = crypto.randomUUID();
  const date = new Date(context.now);
  const expires = Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 1) + 48 * 3_600_000;
  try {
    await cleanupReservations(env, context.now);
    // One SQLite statement checks every unit/window and inserts the whole event.
    // A rejected reservation changes nothing; serialized D1 writes prevent overbooking.
    const result = await env.DB.prepare(
      `INSERT INTO reservations
      (id,session_id,action,submission_id,created_at,expires_at,charges,ip_bucket)
      SELECT ?,?,?,?,?,?,?,? WHERE
      (SELECT value FROM app_settings WHERE key='external_api_enabled')='true'
      AND (SELECT COUNT(*) FROM reservations WHERE ip_bucket=? AND created_at>?) < 10
      AND NOT EXISTS (SELECT 1 FROM reservations WHERE session_id=? AND action=? AND submission_id=?)
      AND NOT EXISTS (
        SELECT 1 FROM json_each(?) AS rule WHERE
        COALESCE((SELECT SUM(json_extract(charge.value,'$.amount'))
          FROM reservations AS prior, json_each(prior.charges) AS charge
          WHERE prior.created_at > json_extract(rule.value,'$.start')
            AND json_extract(charge.value,'$.scope')=json_extract(rule.value,'$.scope')
            AND json_extract(charge.value,'$.unit')=json_extract(rule.value,'$.unit')),0)
          + json_extract(rule.value,'$.amount') > json_extract(rule.value,'$.cap')
      ) RETURNING id`,
    )
      .bind(
        id,
        context.sessionId,
        context.action,
        context.submissionId,
        context.now,
        expires,
        JSON.stringify(charges),
        ipBucket,
        ipBucket,
        context.now - 60_000,
        context.sessionId,
        context.action,
        context.submissionId,
        JSON.stringify(rules),
      )
      .first<{ id: string }>();
    if (!result || result.id !== id) {
      const duplicate = await env.DB.prepare(
        'SELECT id FROM reservations WHERE session_id=? AND action=? AND submission_id=?',
      )
        .bind(context.sessionId, context.action, context.submissionId)
        .first();
      if (duplicate) return { status: 409, outcome: 'duplicate' };
      const enabled = await env.DB.prepare(
        "SELECT value FROM app_settings WHERE key='external_api_enabled'",
      ).first<string>('value');
      return enabled === 'true'
        ? cached && provider.cache
          ? { status: 200, outcome: 'partial', result: provider.cache.stale(cached) }
          : { status: 429, outcome: 'limited' }
        : unavailable();
    }
    const enabled = await env.DB.prepare(
      "SELECT value FROM app_settings WHERE key='external_api_enabled'",
    ).first<string>('value');
    if (enabled !== 'true' || env.EXTERNAL_API_ENABLED !== 'true') return unavailable();
    // Never refund timeouts, ambiguous commits, or failed attempts. Never retry.
    const resultBody = await provider.dispatch(input, AbortSignal.timeout(12_000));
    if (cacheKey)
      await env.DB.prepare(
        'INSERT INTO source_cache(key,created_at,expires_at,payload) VALUES(?,?,?,?) ON CONFLICT(key) DO UPDATE SET created_at=excluded.created_at,expires_at=excluded.expires_at,payload=excluded.payload',
      )
        .bind(cacheKey, context.now, context.now + 86_400_000, JSON.stringify(resultBody))
        .run();
    return { status: 200, outcome: 'complete', result: resultBody };
  } catch {
    return unavailable();
  }
}

export async function cleanupReservations(env: Env, now: number) {
  if (!env.DB) throw new Error('Quota store unavailable');
  await env.DB.batch([
    env.DB.prepare(
      'UPDATE reservations SET ip_bucket=NULL WHERE ip_bucket IS NOT NULL AND created_at<=?',
    ).bind(now - 60_000),
    env.DB.prepare('DELETE FROM reservations WHERE expires_at<=?').bind(now),
    env.DB.prepare('DELETE FROM source_cache WHERE expires_at<=?').bind(now),
  ]);
}

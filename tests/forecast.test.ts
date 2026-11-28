import test from 'node:test';
import assert from 'node:assert/strict';
import { compareForecastWindows, type ForecastInterval } from '../src/domain/forecast.ts';

const intervals: ForecastInterval[] = [
  { start: '2026-11-28T09:00:00Z', end: '2026-11-28T12:00:00Z', value: 40 },
  { start: '2026-11-28T12:00:00Z', end: '2026-11-28T15:00:00Z', value: 20 },
  { start: '2026-11-28T15:00:00Z', end: '2026-11-28T18:00:00Z', value: 20 }
];
const context = {
  verified: true, model: 'fixture-regional-model', metric: 'pm2_5', unit: 'µg/m³',
  averagingPeriod: 'native-three-hour', nativeIntervalHours: 3,
  retrievedAt: '2026-11-28T08:30:00Z', intervals
};
const request = { start: '2026-11-28T09:00:00Z', end: '2026-11-28T18:00:00Z', now: '2026-11-28T09:00:00Z' };

test('comparison uses native regional intervals and picks the earlier distinct minimum', () => {
  assert.deepEqual(compareForecastWindows(context, request), {
    kind: 'comparative-window', start: '2026-11-28T12:00:00Z', end: '2026-11-28T15:00:00Z',
    metric: 'pm2_5', unit: 'µg/m³', model: 'fixture-regional-model',
    qualifier: 'Comparatively lower regional forecast; not a park measurement or assurance of safe exposure. Check destination hours and household ventilation needs.'
  });
});

test('unverified, stale, tied, malformed and interpolated-hourly evidence never creates a planning claim', () => {
  for (const invalid of [
    { ...context, verified: false },
    { ...context, retrievedAt: '2026-11-28T05:59:59Z' },
    { ...context, metric: 'unknown' },
    { ...context, unit: 'unknown' },
    { ...context, intervals: intervals.map(interval => ({ ...interval, value: 20 })) },
    { ...context, intervals: [intervals[0], { ...intervals[1], value: Number.NaN }] },
    { ...context, intervals: [{ ...intervals[0], value: null }] },
    { ...context, intervals: [intervals[0], { ...intervals[1], value: null }, intervals[2]] },
    { ...context, intervals: [intervals[0], intervals[2]] },
    { ...context, intervals: [intervals[0], intervals[1]] },
    { ...context, intervals: [{ ...intervals[1], value: 40 }, intervals[2]] },
    { ...context, intervals: [intervals[0], { ...intervals[1], end: '2026-11-28T13:00:00Z' }] },
    { ...context, intervals: [intervals[0], { ...intervals[1], start: '2026-11-28T10:00:00Z' }] }
  ]) assert.equal(compareForecastWindows(invalid, request).kind, 'unavailable');
  assert.equal(compareForecastWindows(context, { ...request, precautionsExcludeWindow: true }).kind, 'unavailable');
  assert.equal(compareForecastWindows(context, { ...request, end: '2026-11-29T10:00:00Z' }).kind, 'unavailable');
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  compareForecastWindows,
  regionalWindow,
  type ForecastInterval,
} from '../src/domain/forecast.ts';

// Hourly CAMS-style output; only UTC hours divisible by three are model steps for 00/12 UTC runs.
const hourly = (from: string, values: (number | null)[]) =>
  values.map((value, index) => ({
    time: new Date(Date.parse(from) + index * 3_600_000).toISOString(),
    value,
  }));
const evidence = (
  samples: { time: string; value: number | null }[],
  retrievedAt = '2026-11-28T11:30:00.000Z',
) => ({
  model: 'CAMS global atmospheric composition',
  metric: 'pm2_5',
  unit: 'µg/m³',
  retrievedAt,
  samples,
});

test('regional window compares only model time steps and reports the lowest one with its range', () => {
  // Steps at 12Z=60, 15Z=40, 18Z=55, 21Z=58; the interpolated 16Z dip of 10 must be ignored.
  const samples = hourly(
    '2026-11-28T12:00:00Z',
    [60, 59, 50, 40, 10, 45, 55, 56, 57, 58, 58, 58, 58],
  );
  assert.deepEqual(
    regionalWindow(evidence(samples), {
      start: '2026-11-28T12:00:00Z',
      end: '2026-11-29T00:00:00Z',
      now: '2026-11-28T12:00:00Z',
    }),
    {
      kind: 'comparative-window',
      step: '2026-11-28T15:00:00.000Z',
      start: '2026-11-28T13:30:00.000Z',
      end: '2026-11-28T16:30:00.000Z',
      lowest: 40,
      highest: 60,
      metric: 'pm2_5',
      unit: 'µg/m³',
      model: 'CAMS global atmospheric composition',
      qualifier:
        'Comparatively lower regional forecast; not a park measurement or assurance of safe exposure. Check destination hours and household ventilation needs.',
    },
  );
});

test('regional window reports similar conditions for immaterial differences and nothing for weak evidence', () => {
  const request = {
    start: '2026-11-28T12:00:00Z',
    end: '2026-11-29T00:00:00Z',
    now: '2026-11-28T12:00:00Z',
  };
  const flat = hourly('2026-11-28T12:00:00Z', [50, 50, 50, 48, 48, 48, 49, 49, 49, 52, 52, 52, 52]);
  assert.deepEqual(regionalWindow(evidence(flat), request), {
    kind: 'similar',
    lowest: 48,
    highest: 52,
    metric: 'pm2_5',
    unit: 'µg/m³',
    reason:
      'Regional forecast estimates change little across your time range, so no time is singled out as better.',
  });
  const varied = hourly(
    '2026-11-28T12:00:00Z',
    [60, 60, 60, 40, 40, 40, 55, 55, 55, 58, 58, 58, 58],
  );
  for (const [label, value] of [
    ['stale', regionalWindow(evidence(varied, '2026-11-28T08:59:00.000Z'), request)],
    [
      'missing step',
      regionalWindow(
        evidence(
          varied.map((sample, index) => (index === 3 ? { ...sample, value: null } : sample)),
        ),
        request,
      ),
    ],
    [
      'too short',
      regionalWindow(evidence(varied), {
        ...request,
        start: '2026-11-28T12:30:00Z',
        end: '2026-11-28T17:00:00Z',
      }),
    ],
    ['range beyond evidence', regionalWindow(evidence(varied.slice(0, 7)), request)],
    ['wrong unit', regionalWindow({ ...evidence(varied), unit: 'ppb' }, request)],
  ] as const)
    assert.equal(value.kind, 'unavailable', label);
  // A flat forecast is real evidence of no difference, not missing data.
  assert.equal(
    regionalWindow(evidence(varied.map((sample) => ({ ...sample, value: 30 }))), request).kind,
    'similar',
  );
  assert.deepEqual(
    regionalWindow(evidence(varied), {
      ...request,
      start: '2026-11-28T12:30:00Z',
      end: '2026-11-28T17:00:00Z',
    }),
    { kind: 'unavailable', cause: 'too-few-steps' },
  );
});

test('a range starting moments before the evaluation clock uses the current time and clips the shown block to the range', () => {
  const samples = hourly(
    '2026-11-28T12:00:00Z',
    [60, 59, 50, 40, 10, 45, 55, 56, 57, 58, 58, 58, 58],
  );
  const window = regionalWindow(evidence(samples), {
    start: '2026-11-28T13:59:59.900Z',
    end: '2026-11-28T18:30:00Z',
    now: '2026-11-28T14:00:00Z',
  });
  assert.equal(window.kind, 'comparative-window');
  assert.deepEqual(
    window.kind === 'comparative-window' && [
      window.step,
      window.start,
      window.end,
      window.lowest,
      window.highest,
    ],
    ['2026-11-28T15:00:00.000Z', '2026-11-28T14:00:00.000Z', '2026-11-28T16:30:00.000Z', 40, 55],
  );
});

const intervals: ForecastInterval[] = [
  { start: '2026-11-28T09:00:00Z', end: '2026-11-28T12:00:00Z', value: 40 },
  { start: '2026-11-28T12:00:00Z', end: '2026-11-28T15:00:00Z', value: 20 },
  { start: '2026-11-28T15:00:00Z', end: '2026-11-28T18:00:00Z', value: 20 },
];
const context = {
  verified: true,
  model: 'fixture-regional-model',
  metric: 'pm2_5',
  unit: 'µg/m³',
  averagingPeriod: 'native-three-hour',
  nativeIntervalHours: 3,
  retrievedAt: '2026-11-28T08:30:00Z',
  intervals,
};
const request = {
  start: '2026-11-28T09:00:00Z',
  end: '2026-11-28T18:00:00Z',
  now: '2026-11-28T09:00:00Z',
};

test('comparison uses native regional intervals and picks the earlier distinct minimum', () => {
  assert.deepEqual(compareForecastWindows(context, request), {
    kind: 'comparative-window',
    start: '2026-11-28T12:00:00Z',
    end: '2026-11-28T15:00:00Z',
    metric: 'pm2_5',
    unit: 'µg/m³',
    model: 'fixture-regional-model',
    qualifier:
      'Comparatively lower regional forecast; not a park measurement or assurance of safe exposure. Check destination hours and household ventilation needs.',
  });
});

test('unverified, stale, tied, malformed and interpolated-hourly evidence never creates a planning claim', () => {
  for (const invalid of [
    { ...context, verified: false },
    { ...context, retrievedAt: '2026-11-28T05:59:59Z' },
    { ...context, metric: 'unknown' },
    { ...context, unit: 'unknown' },
    { ...context, intervals: intervals.map((interval) => ({ ...interval, value: 20 })) },
    { ...context, intervals: [intervals[0], { ...intervals[1], value: Number.NaN }] },
    { ...context, intervals: [{ ...intervals[0], value: null }] },
    { ...context, intervals: [intervals[0], { ...intervals[1], value: null }, intervals[2]] },
    { ...context, intervals: [intervals[0], intervals[2]] },
    { ...context, intervals: [intervals[0], intervals[1]] },
    { ...context, intervals: [{ ...intervals[1], value: 40 }, intervals[2]] },
    { ...context, intervals: [intervals[0], { ...intervals[1], end: '2026-11-28T13:00:00Z' }] },
    { ...context, intervals: [intervals[0], { ...intervals[1], start: '2026-11-28T10:00:00Z' }] },
  ])
    assert.equal(compareForecastWindows(invalid, request).kind, 'unavailable');
  assert.equal(
    compareForecastWindows(context, { ...request, precautionsExcludeWindow: true }).kind,
    'unavailable',
  );
  assert.equal(
    compareForecastWindows(context, { ...request, end: '2026-11-29T10:00:00Z' }).kind,
    'unavailable',
  );
});

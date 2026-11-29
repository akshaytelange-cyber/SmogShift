export interface ForecastInterval {
  start: string;
  end: string;
  value: number | null;
}

/** Built only by a validated server adapter; never accepted from browser input. */
export interface RegionalForecast {
  verified: boolean;
  model: string;
  metric: string;
  unit: string;
  averagingPeriod: string;
  nativeIntervalHours: number;
  retrievedAt: string;
  intervals: ForecastInterval[];
}

export function compareForecastWindows(
  forecast: RegionalForecast,
  request: { start: string; end: string; now: string; precautionsExcludeWindow?: boolean },
) {
  const unavailable = {
    kind: 'unavailable' as const,
    reason: 'No supported comparative forecast window.',
  };
  if (!forecast.verified || request.precautionsExcludeWindow) return unavailable;
  const start = Date.parse(request.start);
  const end = Date.parse(request.end);
  const now = Date.parse(request.now);
  const retrieved = Date.parse(forecast.retrievedAt);
  const nativeDuration = forecast.nativeIntervalHours * 3_600_000;
  const compatibleMetric =
    (forecast.metric === 'pm2_5' && forecast.unit === 'µg/m³') ||
    (['us_aqi', 'european_aqi'].includes(forecast.metric) && forecast.unit === 'index');
  if (
    ![start, end, now, retrieved, nativeDuration].every(Number.isFinite) ||
    !compatibleMetric ||
    !forecast.model.trim() ||
    !forecast.averagingPeriod.trim() ||
    nativeDuration <= 0 ||
    start < now ||
    end <= start ||
    end > now + 86_400_000 ||
    retrieved > now ||
    now - retrieved > 10_800_000
  )
    return unavailable;
  const ordered = [...forecast.intervals].sort(
    (left, right) => Date.parse(left.start) - Date.parse(right.start),
  );
  if (
    ordered.some((interval, index) => {
      const from = Date.parse(interval.start);
      const until = Date.parse(interval.end);
      return (
        !Number.isFinite(from) ||
        !Number.isFinite(until) ||
        until - from !== nativeDuration ||
        (interval.value !== null && (!Number.isFinite(interval.value) || interval.value < 0)) ||
        (index > 0 && from < Date.parse(ordered[index - 1].end))
      );
    })
  )
    return unavailable;
  const candidates = ordered.filter(
    (interval) => Date.parse(interval.start) >= start && Date.parse(interval.end) <= end,
  );
  if (
    candidates.length < 2 ||
    candidates.some(
      (interval, index) =>
        interval.value === null || (index > 0 && interval.start !== candidates[index - 1].end),
    )
  )
    return unavailable;
  // Partial boundary intervals are excluded; a whole missing native interval is not.
  if (
    Date.parse(candidates[0].start) - start >= nativeDuration ||
    end - Date.parse(candidates[candidates.length - 1].end) >= nativeDuration
  )
    return unavailable;
  const values = candidates.map((interval) => interval.value!);
  if (Math.min(...values) === Math.max(...values)) return unavailable;
  const best = [...candidates].sort(
    (left, right) => left.value! - right.value! || Date.parse(left.start) - Date.parse(right.start),
  )[0];
  return {
    kind: 'comparative-window' as const,
    start: best.start,
    end: best.end,
    metric: forecast.metric,
    unit: forecast.unit,
    model: forecast.model,
    qualifier:
      'Comparatively lower regional forecast; not a park measurement or assurance of safe exposure. Check destination hours and household ventilation needs.',
  };
}

/** Digit-free Mumbai (IST) day part, so model text can refer to a time without numbers. */
export function istDayPart(iso: string) {
  const hour = new Date(Date.parse(iso) + 19_800_000).getUTCHours();
  return hour < 5
    ? 'overnight'
    : hour < 8
      ? 'early morning'
      : hour < 12
        ? 'morning'
        : hour < 16
          ? 'afternoon'
          : hour < 21
            ? 'evening'
            : 'late evening';
}

const STEP_HOURS = 3;
const HALF_STEP_MS = (STEP_HOURS * 3_600_000) / 2;
/**
 * Presentation rule, not a health threshold: the lowest model step must be at least this
 * fraction below the highest before one time is singled out as comparatively better.
 */
export const MATERIAL_RELATIVE_DIFFERENCE = 0.15;

/**
 * CAMS global runs from 00 and 12 UTC (ECMWF CAMS documentation). Whether its PM2.5 output is
 * natively hourly (ECMWF) or three-hourly (Open-Meteo table), valid times at UTC hours divisible
 * by three are always model steps, so only those instantaneous samples are compared; other hours
 * may be interpolated. The shown block is the step plus or minus half a step, clipped to the range.
 */
export function regionalWindow(
  evidence: {
    model: string;
    metric: string;
    unit: string;
    retrievedAt: string;
    samples: { time: string; value: number | null }[];
  },
  request: { start: string; end: string; now: string },
) {
  const none = (cause: 'evidence' | 'too-few-steps') => ({ kind: 'unavailable' as const, cause });
  const now = Date.parse(request.now),
    retrieved = Date.parse(evidence.retrievedAt);
  const from = Math.max(Date.parse(request.start), now),
    until = Date.parse(request.end);
  if (
    ![now, retrieved, from, until].every(Number.isFinite) ||
    evidence.metric !== 'pm2_5' ||
    evidence.unit !== 'µg/m³' ||
    !evidence.model.trim() ||
    retrieved > now ||
    now - retrieved > 10_800_000 ||
    until <= from ||
    until > now + 86_400_000
  )
    return none('evidence');
  const steps = evidence.samples
    .map((sample) => ({ time: Date.parse(sample.time), value: sample.value }))
    .filter(
      (sample) => Number.isFinite(sample.time) && sample.time % (STEP_HOURS * 3_600_000) === 0,
    )
    .sort((left, right) => left.time - right.time);
  const inRange = steps.filter((step) => step.time >= from && step.time <= until);
  // Evidence must reach both ends of the range; a missing step is never silently skipped.
  if (
    !inRange.length ||
    inRange[0].time - from >= 2 * HALF_STEP_MS ||
    until - inRange[inRange.length - 1].time >= 2 * HALF_STEP_MS ||
    inRange.some(
      (step, index) =>
        step.value === null ||
        !Number.isFinite(step.value) ||
        step.value < 0 ||
        (index > 0 && step.time - inRange[index - 1].time !== 2 * HALF_STEP_MS),
    )
  )
    return none('evidence');
  if (inRange.length < 2) return none('too-few-steps');
  const values = inRange.map((step) => step.value!);
  const lowest = Math.min(...values),
    highest = Math.max(...values);
  if (lowest === highest || (highest - lowest) / highest < MATERIAL_RELATIVE_DIFFERENCE)
    return {
      kind: 'similar' as const,
      lowest,
      highest,
      metric: evidence.metric,
      unit: evidence.unit,
      reason:
        'Regional forecast estimates change little across your time range, so no time is singled out as better.',
    };
  const best = inRange.find((step) => step.value === lowest)!;
  return {
    kind: 'comparative-window' as const,
    step: new Date(best.time).toISOString(),
    start: new Date(Math.max(best.time - HALF_STEP_MS, from)).toISOString(),
    end: new Date(Math.min(best.time + HALF_STEP_MS, until)).toISOString(),
    lowest,
    highest,
    metric: evidence.metric,
    unit: evidence.unit,
    model: evidence.model,
    qualifier:
      'Comparatively lower regional forecast; not a park measurement or assurance of safe exposure. Check destination hours and household ventilation needs.',
  };
}

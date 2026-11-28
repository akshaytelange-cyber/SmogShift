export interface ForecastInterval { start: string; end: string; value: number | null }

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
  request: { start: string; end: string; now: string; precautionsExcludeWindow?: boolean }
) {
  const unavailable = { kind: 'unavailable' as const, reason: 'No supported comparative forecast window.' };
  if (!forecast.verified || request.precautionsExcludeWindow) return unavailable;
  const start = Date.parse(request.start);
  const end = Date.parse(request.end);
  const now = Date.parse(request.now);
  const retrieved = Date.parse(forecast.retrievedAt);
  const nativeDuration = forecast.nativeIntervalHours * 3_600_000;
  const compatibleMetric = (forecast.metric === 'pm2_5' && forecast.unit === 'µg/m³')
    || (['us_aqi', 'european_aqi'].includes(forecast.metric) && forecast.unit === 'index');
  if (![start, end, now, retrieved, nativeDuration].every(Number.isFinite)
    || !compatibleMetric || !forecast.model.trim() || !forecast.averagingPeriod.trim()
    || nativeDuration <= 0 || start < now || end <= start || end > now + 86_400_000
    || retrieved > now || now - retrieved > 10_800_000) return unavailable;
  const ordered = [...forecast.intervals].sort((left, right) => Date.parse(left.start) - Date.parse(right.start));
  if (ordered.some((interval, index) => {
    const from = Date.parse(interval.start);
    const until = Date.parse(interval.end);
    return !Number.isFinite(from) || !Number.isFinite(until) || until - from !== nativeDuration
      || (interval.value !== null && (!Number.isFinite(interval.value) || interval.value < 0))
      || (index > 0 && from < Date.parse(ordered[index - 1].end));
  })) return unavailable;
  const candidates = ordered.filter(interval =>
    Date.parse(interval.start) >= start && Date.parse(interval.end) <= end
  );
  if (candidates.length < 2 || candidates.some((interval, index) => interval.value === null
    || (index > 0 && interval.start !== candidates[index - 1].end))) return unavailable;
  // Partial boundary intervals are excluded; a whole missing native interval is not.
  if (Date.parse(candidates[0].start) - start >= nativeDuration
    || end - Date.parse(candidates[candidates.length - 1].end) >= nativeDuration) return unavailable;
  const values = candidates.map(interval => interval.value!);
  if (Math.min(...values) === Math.max(...values)) return unavailable;
  const best = [...candidates].sort((left, right) => left.value! - right.value! || Date.parse(left.start) - Date.parse(right.start))[0];
  return {
    kind: 'comparative-window' as const, start: best.start, end: best.end,
    metric: forecast.metric, unit: forecast.unit, model: forecast.model,
    qualifier: 'Comparatively lower regional forecast; not a park measurement or assurance of safe exposure. Check destination hours and household ventilation needs.'
  };
}

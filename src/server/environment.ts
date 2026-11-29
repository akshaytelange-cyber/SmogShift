import { localities } from '../domain/localities.ts';
import { isOneOf } from '../domain/choices.ts';
import { straightLineDistanceKm } from '../domain/places.ts';
import type { Provider } from './gateway.ts';
import { istDayPart, regionalWindow } from '../domain/forecast.ts';

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw new Error('Invalid source');
  return value as Record<string, unknown>;
}
function normalize(raw: unknown, locality: string, now: number) {
  const data = record(raw);
  const hourly = record(data.hourly);
  const units = record(data.hourly_units);
  if (
    data.error ||
    data.utc_offset_seconds !== 0 ||
    units.time !== 'unixtime' ||
    !isOneOf(['μg/m³', 'µg/m³'], units.pm2_5) ||
    typeof data.latitude !== 'number' ||
    !Number.isFinite(data.latitude) ||
    data.latitude < 18 ||
    data.latitude > 20 ||
    typeof data.longitude !== 'number' ||
    !Number.isFinite(data.longitude) ||
    data.longitude < 72 ||
    data.longitude > 74 ||
    !Array.isArray(hourly.time) ||
    !Array.isArray(hourly.pm2_5) ||
    hourly.time.length !== hourly.pm2_5.length ||
    hourly.time.length < 2 ||
    hourly.time.length > 49
  )
    throw new Error('Invalid source');
  const anchor = localities.find((item) => item.id === locality);
  // Conservative spatial mismatch rejection, not a precision or health threshold.
  if (
    !anchor ||
    straightLineDistanceKm(anchor, { latitude: data.latitude, longitude: data.longitude }) > 80
  )
    throw new Error('Wrong source region');
  const values: unknown[] = hourly.pm2_5;
  const times: unknown[] = hourly.time;
  const samples = times.map((time: unknown, index: number) => {
    const value = values[index];
    if (
      typeof time !== 'number' ||
      !Number.isSafeInteger(time) ||
      (index > 0 && time !== Number(times[index - 1]) + 3600) ||
      time * 1000 < now - 86_400_000 ||
      time * 1000 > now + 3 * 86_400_000 ||
      !(value === null || (typeof value === 'number' && Number.isFinite(value) && value >= 0))
    )
      throw new Error('Invalid source');
    return { time: new Date(time * 1000).toISOString(), value };
  });
  if (!samples.some((sample) => Date.parse(sample.time) >= now && sample.value !== null))
    throw new Error('No usable forecast');
  return {
    locality,
    generatedAt: new Date(now).toISOString(),
    observation: {
      status: 'unavailable',
      reason:
        'CPCB station validation requires a configured key and verified units/terms. No station measurement or aggregate AQI is supplied.',
    },
    forecast: {
      status: 'available',
      kind: 'regional-model',
      model: 'CAMS global atmospheric composition',
      source: 'Open-Meteo / Copernicus CAMS',
      sourceUrl: 'https://open-meteo.com/en/docs/air-quality-api',
      attributionUrl: 'https://ads.atmosphere.copernicus.eu/',
      retrievedAt: new Date(now).toISOString(),
      validFrom: samples[0].time,
      validUntil: samples[samples.length - 1].time,
      metric: 'pm2_5',
      unit: 'µg/m³',
      spatialResolutionKm: 45,
      nativeIntervalHours: 3,
      outputIntervalHours: 1,
      temporalMeaning:
        'Instantaneous modeled concentration; hourly output may be interpolated from three-hour model data. Comparisons use only model time steps at UTC hours divisible by three.',
      planningWindowsAvailable: true,
      limitation:
        'Regional model estimate, not a station observation, indoor measurement or park-specific AQI. Time comparisons use model time steps only and describe the whole region.',
      grid: { latitude: data.latitude, longitude: data.longitude },
      samples,
    },
  };
}

export type AirEvidence = ReturnType<typeof normalize>;

/** Only accepts evidence obtained through the validated server provider. */
export function environmentalContext(evidence: AirEvidence | undefined, now: number) {
  if (!evidence)
    return {
      status: 'unavailable',
      limitation: 'Outdoor context unavailable. No station or indoor measurement is supplied.',
    } as const;
  const forecast = evidence.forecast;
  const fresh =
    forecast.status === 'available' &&
    Date.parse(forecast.retrievedAt) <= now &&
    now - Date.parse(forecast.retrievedAt) <= 3 * 3_600_000;
  const sample = fresh
    ? forecast.samples.find((item) => Date.parse(item.time) >= now && item.value !== null)
    : undefined;
  return {
    status: sample ? 'available' : 'stale',
    locality: evidence.locality,
    source: forecast.source,
    sourceUrl: forecast.sourceUrl,
    attributionUrl: forecast.attributionUrl,
    retrievedAt: forecast.retrievedAt,
    ...(sample ? { sample: { ...sample, unit: forecast.unit } } : {}),
    limitation:
      'Regional modeled PM2.5 context only; no station, indoor or park measurement. Time comparisons, when shown, use model time steps for the whole region. Never treat this as a safe-exposure or window-opening instruction.',
  };
}

const windowUnavailable = {
  kind: 'unavailable' as const,
  reason: 'No current regional forecast is available, so times are not compared.',
};
const windowTooShort = {
  kind: 'unavailable' as const,
  reason:
    'Your time range covers too few forecast time steps to compare. Choose a longer range under Time and travel (up to a day ahead) to compare times.',
};
/** Comparative window from fresh validated evidence only; stale or missing evidence never yields a time claim. */
export function forecastWindow(
  evidence: AirEvidence | undefined,
  range: { start: string; end: string },
  now: number,
) {
  const forecast = evidence?.forecast;
  if (!forecast || forecast.status !== 'available') return windowUnavailable;
  const window = regionalWindow(forecast, { ...range, now: new Date(now).toISOString() });
  return window.kind !== 'unavailable'
    ? window
    : window.cause === 'too-few-steps'
      ? windowTooShort
      : windowUnavailable;
}
/** Model-facing evidence without limitation prose the output validator would reject if echoed. */
export function environmentForModel(context: ReturnType<typeof environmentalContext>) {
  // Numeric samples stay server-rendered; the validator rejects numerals the model might echo.
  return {
    status: context.status,
    kind: 'coarse regional model estimate, not a measurement of any room or park',
  };
}
/** Digit-free summary for model context; numeric facts stay server-rendered. */
export function windowForModel(window: ReturnType<typeof forecastWindow>) {
  if (window.kind === 'comparative-window')
    return {
      kind: window.kind,
      period: istDayPart(window.step),
      basis: 'regional model time steps; not a park measurement',
    };
  if (window.kind === 'similar')
    return { kind: window.kind, basis: 'regional estimates change little across the time range' };
  return { kind: window.kind };
}

export function createForecastProvider(
  options: { transport?: typeof fetch; now?: () => number } = {},
): Provider {
  const now = options.now ?? Date.now;
  return {
    pool: 'open-meteo',
    budgets: {
      requests: {
        global: { minute: 2, day: 30, month: 300 },
        session: { minute: 2, day: 5, month: 20 },
      },
    },
    validate(input) {
      const data = record(input);
      if (
        typeof data.locality !== 'string' ||
        !localities.some((locality) => locality.id === data.locality) ||
        Object.keys(data).length !== 1
      )
        throw new Error('Invalid locality');
      return data.locality;
    },
    units: () => ({ requests: 1 }),
    cache: {
      freshMs: 3 * 3_600_000,
      key: (input) => String(input),
      validate(value) {
        const data = record(value);
        const forecast = record(data.forecast);
        if (
          typeof data.locality !== 'string' ||
          !localities.some((locality) => locality.id === data.locality) ||
          typeof forecast.retrievedAt !== 'string' ||
          !Number.isFinite(Date.parse(forecast.retrievedAt)) ||
          forecast.metric !== 'pm2_5' ||
          forecast.unit !== 'µg/m³' ||
          forecast.kind !== 'regional-model' ||
          typeof forecast.planningWindowsAvailable !== 'boolean' ||
          !Array.isArray(forecast.samples)
        )
          throw new Error('Invalid cached source');
        const grid = record(forecast.grid);
        return normalize(
          {
            latitude: grid.latitude,
            longitude: grid.longitude,
            utc_offset_seconds: 0,
            hourly_units: { time: 'unixtime', pm2_5: 'µg/m³' },
            hourly: {
              time: forecast.samples.map(
                (sample) => Date.parse(String(record(sample).time)) / 1000,
              ),
              pm2_5: forecast.samples.map((sample) => record(sample).value),
            },
          },
          data.locality,
          Date.parse(forecast.retrievedAt),
        );
      },
      stale(value) {
        const data = record(value);
        return { ...data, forecast: { ...record(data.forecast), status: 'stale' } };
      },
    },
    async dispatch(input, signal) {
      const locality = localities.find((item) => item.id === input)!;
      const url = new URL('https://air-quality-api.open-meteo.com/v1/air-quality');
      for (const [key, value] of Object.entries({
        latitude: locality.latitude,
        longitude: locality.longitude,
        hourly: 'pm2_5',
        domains: 'cams_global',
        timeformat: 'unixtime',
        timezone: 'GMT',
        forecast_hours: 25,
      }))
        url.searchParams.set(key, String(value));
      const response = await (options.transport ?? fetch)(url, {
        signal,
        redirect: 'manual',
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error('Source unavailable');
      const reader = response.body?.getReader();
      if (!reader) throw new Error('Missing source');
      const decoder = new TextDecoder('utf-8', { fatal: true });
      let size = 0;
      let text = '';
      while (true) {
        const part = await reader.read();
        if (part.done) break;
        size += part.value.byteLength;
        if (size > 65_536) {
          await reader.cancel();
          throw new Error('Source oversized');
        }
        text += decoder.decode(part.value, { stream: true });
      }
      text += decoder.decode();
      return normalize(JSON.parse(text), locality.id, now());
    },
  };
}

import dataset from '../../public/data/mumbai-places.json' with { type: 'json' };
import { parseDestinationDataset, straightLineDistanceKm } from '../domain/places.ts';
import { isOneOf } from '../domain/choices.ts';
import type { Provider } from './gateway.ts';

const places = parseDestinationDataset(dataset);
interface RouteInput {
  origin: { latitude: number; longitude: number };
  mode: 'walking' | 'driving';
  destinationIds: string[];
}
interface MatrixRequest {
  locations: number[][];
  sources: string[];
  destinations: string[];
  metrics: string[];
  units: 'm';
  profile: 'foot-walking' | 'driving-car';
}

function validate(input: unknown): RouteInput {
  if (!input || typeof input !== 'object') throw new Error('Invalid routes');
  const value = input as Partial<RouteInput>;
  const origin = value.origin;
  if (
    !origin ||
    !Number.isFinite(origin.latitude) ||
    origin.latitude < 18.89 ||
    origin.latitude > 19.15 ||
    !Number.isFinite(origin.longitude) ||
    origin.longitude < 72.79 ||
    origin.longitude > 72.9 ||
    !isOneOf(['walking', 'driving'], value.mode) ||
    !Array.isArray(value.destinationIds) ||
    value.destinationIds.length < 1 ||
    value.destinationIds.length > 5 ||
    new Set(value.destinationIds).size !== value.destinationIds.length ||
    !value.destinationIds.every((id) =>
      places.some((place) => place.id === id && place.access !== 'restricted'),
    )
  )
    throw new Error('Invalid routes');
  return { origin, mode: value.mode!, destinationIds: value.destinationIds };
}

export function routeFallback(input: unknown) {
  const value = validate(input);
  return value.destinationIds.map((id) => {
    const place = places.find((item) => item.id === id)!;
    const url = new URL('https://www.google.com/maps/dir/');
    url.searchParams.set('api', '1');
    url.searchParams.set('destination', `${place.latitude},${place.longitude}`);
    url.searchParams.set('travelmode', value.mode);
    return {
      id,
      mode: value.mode,
      straightLineKm: straightLineDistanceKm(value.origin, place),
      distanceLabel: 'Straight-line proximity to mapped center; not route distance or an entrance.',
      route: {
        status: 'unavailable',
        distanceKm: null as number | null,
        durationMinutes: null as number | null,
        source: null as string | null,
        retrievedAt: null as string | null,
      },
      mapsUrl: url.href,
      limitation:
        'Route time unavailable. Check access, bookings and the entrance in Maps; mapped centers are not verified entrances.',
    };
  });
}

export function createRoutingProvider(options?: {
  accountingVerified: boolean;
  budgets: Provider['budgets'];
  matrix(request: MatrixRequest, signal: AbortSignal): Promise<unknown>;
}): Provider {
  return {
    pool: 'matrix',
    budgets: options?.accountingVerified ? options.budgets : {},
    validate,
    units(input) {
      const value = validate(input);
      return { requests: 1, elements: value.destinationIds.length };
    },
    async dispatch(input, signal) {
      if (!options?.accountingVerified) throw new Error('Unverified routing');
      const value = validate(input);
      const result = routeFallback(value);
      const request: MatrixRequest = {
        locations: [
          [value.origin.longitude, value.origin.latitude],
          ...value.destinationIds.map((id) => {
            const place = places.find((item) => item.id === id)!;
            return [place.longitude, place.latitude];
          }),
        ],
        sources: ['0'],
        destinations: value.destinationIds.map((_, index) => String(index + 1)),
        metrics: ['distance', 'duration'],
        units: 'm',
        profile: value.mode === 'walking' ? 'foot-walking' : 'driving-car',
      };
      const raw = await options.matrix(request, signal);
      if (!raw || typeof raw !== 'object' || !('distances' in raw) || !('durations' in raw))
        throw new Error('Invalid matrix');
      const { distances, durations } = raw;
      if (
        !Array.isArray(distances) ||
        distances.length !== 1 ||
        !Array.isArray(distances[0]) ||
        distances[0].length !== result.length ||
        !Array.isArray(durations) ||
        durations.length !== 1 ||
        !Array.isArray(durations[0]) ||
        durations[0].length !== result.length
      )
        throw new Error('Invalid matrix');
      return result.map((entry, index) => {
        const distance = distances[0][index];
        const duration = durations[0][index];
        if (
          typeof distance !== 'number' ||
          !Number.isFinite(distance) ||
          distance < 0 ||
          distance > 1_000_000 ||
          typeof duration !== 'number' ||
          !Number.isFinite(duration) ||
          duration < 0 ||
          duration > 86_400
        )
          return entry;
        return {
          ...entry,
          route: {
            status: 'estimated',
            distanceKm: distance / 1000,
            durationMinutes: duration / 60,
            source: 'HeiGIT openrouteservice Matrix',
            retrievedAt: new Date().toISOString(),
          },
        };
      });
    },
  };
}

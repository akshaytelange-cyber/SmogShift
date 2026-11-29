export type OutdoorActivity = 'walking' | 'jogging' | 'children-play' | 'sports' | 'family-outing';
export type PlaceKind = 'park' | 'playground' | 'recreation_ground' | 'pitch' | 'garden';

export function straightLineDistanceKm(
  origin: { latitude: number; longitude: number },
  destination: { latitude: number; longitude: number },
) {
  const radians = Math.PI / 180;
  const arc =
    Math.sin(((destination.latitude - origin.latitude) * radians) / 2) ** 2 +
    Math.cos(origin.latitude * radians) *
      Math.cos(destination.latitude * radians) *
      Math.sin(((destination.longitude - origin.longitude) * radians) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(arc)));
}

export interface Destination {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  kind: PlaceKind;
  /** Curated supported activities; generic park tags alone cannot establish a jogging facility. */
  activities: OutdoorActivity[];
  activityEvidence: 'source-supported' | 'type-heuristic';
  access: 'public' | 'restricted' | 'unknown';
  /** Open/closed requires verified applicability to the requested interval; raw OSM text alone is unknown. */
  hours: { status: 'open' | 'closed' | 'unknown'; raw: string | null };
  sourceUrl: string;
  retrievedAt: string;
}

export function parseDestinationDataset(value: unknown): Destination[] {
  if (
    !value ||
    typeof value !== 'object' ||
    !('places' in value) ||
    !Array.isArray(value.places) ||
    !('license' in value) ||
    value.license !== 'ODbL-1.0'
  )
    throw new Error('Invalid destination dataset');
  const ids = new Set<string>();
  const places: Destination[] = [];
  for (const item of value.places) {
    if (!item || typeof item !== 'object') throw new Error('Invalid destination');
    const place: Partial<Destination> = item;
    if (
      typeof place.id !== 'string' ||
      !/^osm\/(node|way|relation)\/\d+$/.test(place.id) ||
      ids.has(place.id) ||
      typeof place.name !== 'string' ||
      !place.name.trim() ||
      place.name.length > 200 ||
      typeof place.latitude !== 'number' ||
      !Number.isFinite(place.latitude) ||
      place.latitude < 18.89 ||
      place.latitude > 19.15 ||
      typeof place.longitude !== 'number' ||
      !Number.isFinite(place.longitude) ||
      place.longitude < 72.79 ||
      place.longitude > 72.9 ||
      !place.kind ||
      !['park', 'playground', 'recreation_ground', 'pitch', 'garden'].includes(place.kind) ||
      !Array.isArray(place.activities) ||
      !place.activities.length ||
      !place.activities.every((activity) => Object.hasOwn(activityKinds, activity)) ||
      !place.activityEvidence ||
      !['source-supported', 'type-heuristic'].includes(place.activityEvidence) ||
      !place.access ||
      !['public', 'restricted', 'unknown'].includes(place.access) ||
      !place.hours ||
      !['open', 'closed', 'unknown'].includes(place.hours.status) ||
      !(
        place.hours.raw === null ||
        (typeof place.hours.raw === 'string' && place.hours.raw.length <= 500)
      ) ||
      place.sourceUrl !== `https://www.openstreetmap.org/${place.id.slice(4)}` ||
      typeof place.retrievedAt !== 'string' ||
      !Number.isFinite(Date.parse(place.retrievedAt))
    )
      throw new Error('Invalid destination');
    ids.add(place.id);
    places.push({
      id: place.id,
      name: place.name,
      latitude: place.latitude,
      longitude: place.longitude,
      kind: place.kind,
      activities: place.activities,
      activityEvidence: place.activityEvidence,
      access: place.access,
      hours: place.hours,
      sourceUrl: place.sourceUrl,
      retrievedAt: place.retrievedAt,
    });
  }
  return places;
}

const activityKinds: Record<OutdoorActivity, readonly PlaceKind[]> = {
  walking: ['park', 'garden', 'recreation_ground'],
  jogging: ['park', 'recreation_ground'],
  'children-play': ['playground'],
  sports: ['pitch', 'recreation_ground'],
  'family-outing': ['park', 'garden', 'playground', 'recreation_ground'],
};

export function discoverDestinations(
  places: readonly Destination[],
  search: {
    latitude: number;
    longitude: number;
    radiusKm: number;
    activity: OutdoorActivity;
  },
) {
  const validCoordinates = (latitude: number, longitude: number) =>
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180;
  if (
    !validCoordinates(search.latitude, search.longitude) ||
    ![1, 3, 5].includes(search.radiusKm) ||
    !Object.hasOwn(activityKinds, search.activity)
  )
    throw new Error('Invalid destination search');
  const excluded = new Set(
    places
      .filter((place) => place.access === 'restricted' || place.hours.status === 'closed')
      .map((place) => place.id),
  );
  const unique = new Map(places.map((place) => [place.id, place]));
  const eligible = [...unique.values()].filter(
    (place) =>
      !excluded.has(place.id) &&
      validCoordinates(place.latitude, place.longitude) &&
      place.activities.includes(search.activity) &&
      activityKinds[search.activity].includes(place.kind),
  );
  return eligible
    .map((place) => {
      const straightLineKm = straightLineDistanceKm(search, place);
      return { ...place, straightLineKm };
    })
    .filter((place) => place.straightLineKm <= search.radiusKm)
    .sort(
      (left, right) =>
        Number(right.hours.status === 'open') - Number(left.hours.status === 'open') ||
        left.straightLineKm - right.straightLineKm ||
        (left.id < right.id ? -1 : left.id > right.id ? 1 : 0),
    )
    .slice(0, 5);
}

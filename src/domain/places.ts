export type OutdoorActivity = 'walking' | 'jogging' | 'children-play' | 'sports' | 'family-outing';
export type PlaceKind = 'park' | 'playground' | 'recreation_ground' | 'pitch' | 'garden';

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

const activityKinds: Record<OutdoorActivity, readonly PlaceKind[]> = {
  walking: ['park', 'garden', 'recreation_ground'],
  jogging: ['park', 'recreation_ground'],
  'children-play': ['playground'],
  sports: ['pitch', 'recreation_ground'],
  'family-outing': ['park', 'garden', 'playground', 'recreation_ground']
};

export function discoverDestinations(places: readonly Destination[], search: {
  latitude: number; longitude: number; radiusKm: number; activity: OutdoorActivity;
}) {
  const validCoordinates = (latitude: number, longitude: number) => Number.isFinite(latitude)
    && Number.isFinite(longitude) && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
  if (!validCoordinates(search.latitude, search.longitude) || ![1, 3, 5].includes(search.radiusKm)
    || !Object.hasOwn(activityKinds, search.activity)) throw new Error('Invalid destination search');
  const radians = Math.PI / 180;
  const excluded = new Set(places.filter(place => place.access === 'restricted' || place.hours.status === 'closed').map(place => place.id));
  const unique = new Map(places.map(place => [place.id, place]));
  const eligible = [...unique.values()].filter(place => !excluded.has(place.id)
    && validCoordinates(place.latitude, place.longitude) && place.activities.includes(search.activity)
    && activityKinds[search.activity].includes(place.kind));
  return eligible.map(place => {
    const latitudeDelta = (place.latitude - search.latitude) * radians;
    const longitudeDelta = (place.longitude - search.longitude) * radians;
    const arc = Math.sin(latitudeDelta / 2) ** 2
      + Math.cos(search.latitude * radians) * Math.cos(place.latitude * radians) * Math.sin(longitudeDelta / 2) ** 2;
    const straightLineKm = 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(arc)));
    return { ...place, straightLineKm };
  }).filter(place => place.straightLineKm <= search.radiusKm)
    .sort((left, right) => Number(right.hours.status === 'open') - Number(left.hours.status === 'open')
      || left.straightLineKm - right.straightLineKm || (left.id < right.id ? -1 : left.id > right.id ? 1 : 0))
    .slice(0, 5);
}

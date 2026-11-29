import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

// Offline only. No implicit refresh and no third-party code execution.
const raw = JSON.parse(readFileSync('.scratch/smogshift-mvp/evidence/osm-response.json', 'utf8'));
if (raw.remark || !Array.isArray(raw.elements) || raw.elements.length !== 160)
  throw new Error('Unexpected acquisition');
const selected = new Set([
  31144254, 113711205, 207318952, 249860511, 192598441, 230784610, 38757942, 39490158, 202917754,
  151355179, 196848187, 230810029, 207318955, 40291467, 237025762, 203053317, 115840000,
]);
const retrievedAt = '2026-11-28T11:45:46.506Z'; // acquisition file CreationTimeUtc; source base time is retained separately
const keptTags = [
  'name',
  'leisure',
  'landuse',
  'access',
  'opening_hours',
  'sport',
  'description',
  'fee',
  'operator:type',
];
const places = raw.elements
  .filter((element) => element.type === 'way' && selected.has(element.id))
  .map((element) => {
    const tags = Object.fromEntries(
      Object.entries(element.tags).filter(([key]) => keptTags.includes(key)),
    );
    const kind = tags.leisure;
    const activities =
      kind === 'playground'
        ? ['children-play', 'family-outing']
        : kind === 'pitch'
          ? ['sports']
          : ['walking', 'family-outing'];
    if (element.id === 38757942) activities.push('jogging'); // explicit source description lists jogging/walking tracks
    return {
      id: `osm/way/${element.id}`,
      name: tags.name,
      latitude: element.center.lat,
      longitude: element.center.lon,
      kind,
      activities,
      activityEvidence: kind === 'park' ? 'type-heuristic' : 'source-supported',
      access:
        tags.access === 'yes'
          ? 'public'
          : tags.access && !['permissive', 'public'].includes(tags.access)
            ? 'restricted'
            : 'unknown',
      hours: { status: 'unknown', raw: tags.opening_hours ?? null },
      sourceUrl: `https://www.openstreetmap.org/way/${element.id}`,
      retrievedAt,
      coordinateMeaning: 'geometry-bounding-box-center',
      sourceTags: tags,
    };
  });
if (places.length !== selected.size) throw new Error('Missing selected source element');
const dataset = {
  attribution: '© OpenStreetMap contributors',
  license: 'ODbL-1.0',
  licenseUrl: 'https://opendatacommons.org/licenses/odbl/1-0/',
  sourceTimestamp: raw.osm3s.timestamp_osm_base,
  retrievedAt,
  possibleTruncation: true,
  limitation:
    'Small curated subset of a capped extract. Centers are not verified entrances. Check access, fees, facilities and hours before visiting. Activity coverage varies by locality.',
  places,
};
mkdirSync('public/data', { recursive: true });
writeFileSync('public/data/mumbai-places.json', JSON.stringify(dataset, null, 2) + '\n');
// Keep only necessary source facts in evidence; remove contact details and unrelated tags.
raw.elements = raw.elements.map((element) => ({
  ...element,
  tags: Object.fromEntries(Object.entries(element.tags).filter(([key]) => keptTags.includes(key))),
}));
writeFileSync(
  '.scratch/smogshift-mvp/evidence/osm-response.json',
  JSON.stringify(raw, null, 2) + '\n',
);
console.log(`Curated ${places.length} source-backed destinations; all hours remain unverified.`);

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseDestinationDataset } from '../src/domain/places.ts';
import { discoverDestinations, type Destination } from '../src/domain/places.ts';

// Synthetic fixtures only. Coordinates here do not establish actual destinations.
const fixture: Destination = {
  id: 'fixture/park',
  name: 'Synthetic fixture',
  latitude: 19,
  longitude: 72.8,
  kind: 'park',
  activities: ['walking'],
  activityEvidence: 'type-heuristic',
  access: 'unknown',
  hours: { status: 'unknown', raw: null },
  sourceUrl: 'https://www.openstreetmap.org',
  retrievedAt: '2026-11-28',
};
const search = { latitude: 19, longitude: 72.8, radiusKm: 3, activity: 'walking' as const };

test('nearby discovery excludes restricted and incompatible destinations and preserves uncertainty', () => {
  const result = discoverDestinations(
    [
      fixture,
      { ...fixture, id: 'fixture/restricted', access: 'restricted' },
      { ...fixture, id: 'fixture/child-play', kind: 'playground' },
      { ...fixture, id: 'fixture/far', latitude: 20 },
      {
        ...fixture,
        id: 'fixture/closed',
        hours: { status: 'closed', raw: 'fixture known closure' },
      },
    ],
    search,
  );
  assert.deepEqual(
    result.map((place) => place.id),
    ['fixture/park'],
  );
  assert.equal(result[0].hours.status, 'unknown');
  assert.equal(result[0].access, 'unknown');
  assert.equal(result[0].straightLineKm, 0);
  assert.ok(!('aqi' in result[0]));
});

test('source-backed Mumbai dataset preserves provenance and unknown access/hours without fabricated AQI', () => {
  const dataset = JSON.parse(readFileSync('public/data/mumbai-places.json', 'utf8'));
  const places = parseDestinationDataset(dataset);
  assert.ok(places.length >= 12);
  assert.ok(
    places.some((place) => place.id === 'osm/way/31144254' && place.name === "Joggers' Park"),
  );
  assert.ok(
    places.some((place) => place.id === 'osm/way/113711205' && place.name === 'Shivaji Park'),
  );
  assert.ok(
    places.every((place) => place.hours.status === 'unknown' && place.access === 'unknown'),
  );
  assert.throws(() =>
    parseDestinationDataset({ ...dataset, places: [{ ...dataset.places[0], latitude: NaN }] }),
  );
  assert.throws(() =>
    parseDestinationDataset({
      ...dataset,
      places: [{ ...dataset.places[0], sourceUrl: 'https://evil.test' }],
    }),
  );
  assert.throws(() =>
    parseDestinationDataset({ ...dataset, places: [dataset.places[0], dataset.places[0]] }),
  );
  assert.ok(
    discoverDestinations(places, {
      latitude: 19.06,
      longitude: 72.83,
      radiusKm: 3,
      activity: 'children-play',
    }).length > 0,
  );
  assert.ok(
    discoverDestinations(places, {
      latitude: 18.93,
      longitude: 72.83,
      radiusKm: 3,
      activity: 'walking',
    }).length > 0,
  );
});

test('a walking-only park does not become a jogging destination merely from its mapped kind', () => {
  assert.deepEqual(discoverDestinations([fixture], { ...search, activity: 'jogging' }), []);
  const supported: Destination = {
    ...fixture,
    activities: ['walking', 'jogging'],
    activityEvidence: 'source-supported',
  };
  const result = discoverDestinations([supported], { ...search, activity: 'jogging' });
  assert.equal(result.length, 1);
  assert.equal(result[0].activityEvidence, 'source-supported');
});

test('usable hours take precedence for comparable activity fit without pretending unknown hours are closed', () => {
  const result = discoverDestinations(
    [
      { ...fixture, id: 'fixture/unknown-near' },
      {
        ...fixture,
        id: 'fixture/open',
        latitude: 19.001,
        hours: { status: 'open', raw: 'fixture confirmed for requested interval' },
      },
    ],
    search,
  );
  assert.deepEqual(
    result.map((place) => place.id),
    ['fixture/open', 'fixture/unknown-near'],
  );
});

test('discovery deduplicates IDs, resolves equal distance deterministically, caps at five and rejects invalid search', () => {
  const candidates = ['g', 'b', 'f', 'd', 'c', 'e', 'a'].map((id) => ({
    ...fixture,
    id: 'fixture/' + id,
  }));
  assert.deepEqual(
    discoverDestinations([...candidates, candidates[0]], search).map((place) => place.id),
    ['fixture/a', 'fixture/b', 'fixture/c', 'fixture/d', 'fixture/e'],
  );
  assert.deepEqual(
    discoverDestinations([fixture, fixture], search).map((place) => place.id),
    ['fixture/park'],
  );
  assert.deepEqual(
    discoverDestinations([fixture, { ...fixture, access: 'restricted' }], search),
    [],
  );
  assert.deepEqual(discoverDestinations([{ ...fixture, latitude: Number.NaN }], search), []);
  assert.deepEqual(discoverDestinations([], search), []);
  assert.throws(() => discoverDestinations([fixture], { ...search, latitude: 91 }), /search/);
  assert.throws(() => discoverDestinations([fixture], { ...search, radiusKm: 6 }), /search/);
});

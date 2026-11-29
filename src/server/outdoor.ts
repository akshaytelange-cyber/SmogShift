import dataset from '../../public/data/mumbai-places.json' with { type: 'json' };
import {
  discoverDestinations,
  parseDestinationDataset,
  type OutdoorActivity,
} from '../domain/places.ts';
import { localities } from '../domain/localities.ts';
import { isOneOf } from '../domain/choices.ts';
import { guidanceFor } from '../domain/guidance.ts';
import {
  environmentalContext,
  environmentForModel,
  forecastWindow,
  windowForModel,
  type AirEvidence,
} from './environment.ts';
/** Digit-free straight-line proximity for model context; the UI shows the measured figure. */
function proximity(km: number) {
  return km < 1
    ? 'very close (straight-line)'
    : km < 2.5
      ? 'close (straight-line)'
      : km < 4
        ? 'moderate straight-line distance'
        : 'farther away (straight-line)';
}
import { routeFallback } from './routing.ts';
const places = parseDestinationDataset(dataset);
const OUTDOOR_ACTIVITIES: readonly OutdoorActivity[] = [
  'walking',
  'jogging',
  'children-play',
  'sports',
  'family-outing',
];
const TRAVEL_MODES = ['walking', 'driving'] as const;
export function outdoorInput(value: unknown, now = Date.now()) {
  if (!value || typeof value !== 'object') throw new Error('Invalid outing');
  const data = value as Record<string, unknown>;
  if (
    !localities.some((item) => item.id === data.locality) ||
    !isOneOf(OUTDOOR_ACTIVITIES, data.activity)
  )
    throw new Error('Choose location and activity');
  if (data.mode !== undefined && !isOneOf(TRAVEL_MODES, data.mode)) throw new Error('Invalid mode');
  if (
    data.radiusKm !== undefined &&
    (typeof data.radiusKm !== 'number' || ![1, 3, 5].includes(data.radiusKm))
  )
    throw new Error('Invalid radius');
  const defaultEnd = (Math.floor((now + 19_800_000) / 86_400_000) + 1) * 86_400_000 - 19_800_000;
  const start =
    data.start === undefined
      ? now
      : typeof data.start === 'string' && data.start.length <= 40
        ? Date.parse(data.start)
        : NaN;
  const end =
    data.end === undefined
      ? defaultEnd
      : typeof data.end === 'string' && data.end.length <= 40
        ? Date.parse(data.end)
        : NaN;
  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start < now - 60_000 ||
    end <= start ||
    end > now + 86_400_000
  )
    throw new Error('Choose a future interval within the next day');
  return {
    locality: data.locality as string,
    activity: data.activity,
    mode: data.mode ?? 'walking',
    radiusKm: Number(data.radiusKm ?? 3),
    start: new Date(start).toISOString(),
    end: new Date(end).toISOString(),
  };
}
export function outdoorPlan(
  value: unknown,
  evidence?: AirEvidence,
  now = Date.now(),
  receivedAt = now,
) {
  // Validate user times against arrival, but evaluate retrieved evidence against the current clock.
  const input = outdoorInput(value, receivedAt),
    anchor = localities.find((item) => item.id === input.locality)!;
  const candidates = discoverDestinations(places, {
    ...anchor,
    radiusKm: input.radiusKm,
    activity: input.activity,
  });
  const routes = candidates.length
    ? routeFallback({
        origin: anchor,
        mode: input.mode,
        destinationIds: candidates.map((place) => place.id),
      })
    : [];
  return {
    input,
    generation: 'general-guidance',
    precautions: guidanceFor({ feature: 'outdoor' }),
    environment: environmentalContext(evidence, now),
    window: forecastWindow(evidence, { start: input.start, end: input.end }, now),
    destinations: candidates.map((place, index) => ({
      ...place,
      ...routes[index],
      optionId: ['option-a', 'option-b', 'option-c', 'option-d', 'option-e'][index],
      fit:
        place.activityEvidence === 'source-supported'
          ? 'Activity supported by mapped source information.'
          : 'Activity fit inferred from mapped place type; confirm facilities.',
    })),
    limitation:
      'Limited source-backed Mumbai coverage. Ranking uses activity fit, usable hours and straight-line proximity from the selected area anchor, never park AQI. Route times and verified entrances are unavailable.',
  };
}
export function prepareOutdoor(
  value: unknown,
  evidence?: AirEvidence,
  now = Date.now(),
  receivedAt = now,
) {
  const plan = outdoorPlan(value, evidence, now, receivedAt);
  // Reviewed exhaust/source-control rationale: EPA guidance in sources.idling / guidance.ts.
  // A driving preference does not identify the vehicle powertrain or establish trip emissions.
  const travelImpact = {
    pollutionGeneration:
      plan.input.mode === 'walking'
        ? 'Walking itself produces no vehicle exhaust. This is not a route suitability claim.'
        : 'Combustion-powered driving produces exhaust. The vehicle power source is unknown, so do not assume this trip has tailpipe emissions.',
    personalExposure:
      'Lower pollution generation does not establish lower personal exposure or safe travel.',
    suitability:
      'Mobility needs, route distance and route exposure are unknown. Straight-line proximity is not route distance.',
  };
  return {
    feature: 'outdoor' as const,
    allowedActionIds: ['outdoor-options', ...plan.destinations.map((place) => place.optionId)],
    context: {
      input: {
        activity: plan.input.activity,
        mode: plan.input.mode,
        radius: plan.input.radiusKm === 1 ? 'small' : plan.input.radiusKm === 3 ? 'medium' : 'wide',
      },
      environment: environmentForModel(plan.environment),
      window: windowForModel(plan.window),
      travelImpact,
      precautions: plan.precautions.actions.map((action) => ({
        id: action.id,
        title: action.title,
      })),
      destinations: plan.destinations.map((place) => ({
        optionId: place.optionId,
        name: place.name,
        fit: place.fit,
        hours: place.hours.status,
        access: place.access,
        proximity: proximity(place.straightLineKm),
        routeTime: place.route.status === 'estimated' ? 'estimated' : 'unavailable',
      })),
      instruction:
        "Write two to four short sentences for this person. Explain how the chosen activity and travel mode affect which listed options fit best, naming places from the list and referencing their option IDs in actionIds. Where relevant, use travelImpact to explain the selected mode's qualitative pollution-generation implications separately from personal exposure. Respect the selected mode: do not recommend switching to walking or infer mobility, route distance, route exposure or safety. Do not quantify emissions savings. Keep the server order and mention uncertain hours or access. If window kind is comparative-window, mention its period as comparatively better across the whole region, as a separate point from the places, and say opening hours need checking; never pair that period with a named place. If similar, say timing makes little regional difference; otherwise do not suggest a time. Describe distance in words only. Write no digits or units. Never claim a place has cleaner air than another. Use conditional wording such as may, could or consider, and do not invent routes or hours. If no options are listed, use outdoor-options and suggest a wider radius, another area, a shorter outing or postponing.",
    },
  };
}

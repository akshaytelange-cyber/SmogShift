import { guidanceFor, type HomeActivity } from '../domain/guidance.ts';
import { localities } from '../domain/localities.ts';
import { isOneOf } from '../domain/choices.ts';
import {
  environmentalContext,
  environmentForModel,
  forecastWindow,
  windowForModel,
  type AirEvidence,
} from './environment.ts';
export function homeInput(value: unknown) {
  if (!value || typeof value !== 'object') throw new Error('Invalid Home input');
  const data = value as Record<string, unknown>;
  const activities: readonly HomeActivity[] = [
    'airing-out',
    'cooking',
    'cleaning',
    'purifier',
    'general',
  ];
  if (!isOneOf(activities, data.activity)) throw new Error('Invalid activity');
  if (
    data.equipment !== undefined &&
    (!Array.isArray(data.equipment) ||
      data.equipment.length > 5 ||
      !data.equipment.every((item) =>
        ['outdoor-exhaust', 'purifier', 'vacuum', 'ventilation'].includes(item),
      ))
  )
    throw new Error('Invalid equipment');
  if (data.sensitive !== undefined && typeof data.sensitive !== 'boolean')
    throw new Error('Invalid sensitivity');
  if (data.locality !== undefined && !localities.some((item) => item.id === data.locality))
    throw new Error('Invalid locality');
  return {
    activity: data.activity,
    equipment: data.equipment === undefined ? null : (data.equipment as string[]),
    sensitive: typeof data.sensitive === 'boolean' ? data.sensitive : null,
    locality: typeof data.locality === 'string' ? data.locality : null,
  };
}
/** Airing out is the only activity whose advice depends on timing; it compares the next twelve hours. */
const AIRING_HORIZON_MS = 12 * 3_600_000;
export function homeGuidance(value: unknown, evidence?: AirEvidence, now = Date.now()) {
  const input = homeInput(value);
  const environment = environmentalContext(evidence, now);
  const window =
    input.activity === 'airing-out'
      ? forecastWindow(
          evidence,
          {
            start: new Date(now).toISOString(),
            end: new Date(now + AIRING_HORIZON_MS).toISOString(),
          },
          now,
        )
      : undefined;
  return {
    input,
    generation: 'general-guidance',
    environment,
    ...(window ? { window } : {}),
    limitation:
      'Indoor air quality has not been measured. Ventilation depends on outdoor conditions, indoor sources and essential appliance needs.',
    guidance: guidanceFor({
      feature: 'home',
      activity: input.activity,
      equipment: input.equipment ?? undefined,
    }),
  };
}
export function prepareHome(value: unknown, evidence?: AirEvidence, now = Date.now()) {
  const result = homeGuidance(value, evidence, now);
  return {
    feature: 'home' as const,
    context: {
      activity: result.input.activity,
      equipment: result.input.equipment ?? 'unknown',
      sensitivity:
        result.input.sensitive === null
          ? 'unknown'
          : result.input.sensitive
            ? 'extra caution requested'
            : 'no extra caution reported',
      areaSelected: result.input.locality !== null,
      environment: environmentForModel(result.environment),
      ...(result.window ? { window: windowForModel(result.window) } : {}),
      reviewedActions: result.guidance.actions,
      reasoningTask:
        'Write two to four short sentences for this household. Choose the most relevant reviewed actions for the activity, reported equipment and sensitivity. If window kind is comparative-window, explain that for optional airing the regional estimate is comparatively lower in that period, while essential ventilation should continue whenever needed. If similar, say timing makes little regional difference so indoor sources matter more. If outdoor context is unavailable or stale, say so and focus on household source control. Treat the regional estimate as coarse outdoor context only. Write no digits, health categories or indoor readings. Keep necessary ventilation. Treat unknown equipment as unknown and do not default to buying equipment.',
    },
    allowedActionIds: result.guidance.actions.map((action) => action.id),
  };
}

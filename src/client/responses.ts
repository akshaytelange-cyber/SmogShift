import { sources } from '../domain/guidance.ts';
import { isOneOf } from '../domain/choices.ts';
import type { AirEvidence } from '../server/environment.ts';

// Check fields consumed by the UI before installing JSON into component state.
// Scientific validation, safety rules and quota authority remain on the Worker.
function requireValue(condition: unknown): asserts condition {
  if (!condition) throw new Error('Invalid application response');
}
function record(value: unknown): Record<string, unknown> {
  requireValue(value !== null && typeof value === 'object' && !Array.isArray(value));
  return value as Record<string, unknown>;
}
function textFields(value: Record<string, unknown>, keys: string[]) {
  requireValue(keys.every((key) => typeof value[key] === 'string'));
}
function date(value: unknown) {
  return typeof value === 'string' && Number.isFinite(Date.parse(value));
}
function number(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0;
}
function strings(value: unknown) {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}
function https(value: unknown) {
  if (typeof value !== 'string') return false;
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}
function guidance(value: unknown) {
  const plan = record(value);
  requireValue(isOneOf(['general-guidance', 'precaution'], plan.kind));
  textFields(plan, ['limitation']);
  requireValue(Array.isArray(plan.actions));
  for (const value of plan.actions) {
    const action = record(value);
    textFields(action, ['id', 'title', 'reason', 'condition', 'actor', 'cost', 'source']);
    requireValue(
      isOneOf(['you', 'management', 'contractor', 'maintenance', 'driver'], action.actor) &&
        isOneOf(['no-purchase', 'existing-equipment', 'may-cost'], action.cost) &&
        typeof action.source === 'string' &&
        Object.hasOwn(sources, action.source),
    );
  }
  requireValue(plan.advisory === undefined || typeof plan.advisory === 'string');
}
function environment(value: unknown) {
  const context = record(value);
  textFields(context, ['limitation']);
  requireValue(isOneOf(['available', 'stale', 'unavailable'], context.status));
  if (context.status === 'available' || 'source' in context) {
    textFields(context, ['locality', 'source']);
    requireValue(
      date(context.retrievedAt) && https(context.sourceUrl) && https(context.attributionUrl),
    );
  }
  if (context.status === 'available') requireValue(context.sample !== undefined);
  if (context.sample !== undefined) {
    const sample = record(context.sample);
    requireValue(date(sample.time) && number(sample.value));
    textFields(sample, ['unit']);
  }
}
function window(value: unknown) {
  const timing = record(value);
  if (timing.kind === 'unavailable') {
    textFields(timing, ['reason']);
    return;
  }
  requireValue(timing.kind === 'similar' || timing.kind === 'comparative-window');
  requireValue(number(timing.lowest) && number(timing.highest));
  textFields(timing, ['unit']);
  if (timing.kind === 'comparative-window') requireValue(date(timing.step));
}

export function validateAdviceResult(
  action: 'community' | 'home-advice' | 'outdoor',
  value: unknown,
) {
  const result = record(value),
    input = record(result.input);
  requireValue(result.generation === 'ai' || result.generation === 'general-guidance');
  requireValue(date(result.preparedAt));
  textFields(result, ['aiStatus']);
  if (action === 'community') {
    textFields(input, ['scenario', 'description']);
    requireValue(input.role === null || typeof input.role === 'string');
    guidance(result.guidance);
    textFields(record(result.guidance), ['advisory']);
  } else {
    environment(result.environment);
    if (action === 'home-advice') {
      textFields(input, ['activity']);
      requireValue(
        (input.locality === null || typeof input.locality === 'string') &&
          (input.equipment === null || strings(input.equipment)) &&
          (input.sensitive === null || typeof input.sensitive === 'boolean'),
      );
      guidance(result.guidance);
      textFields(result, ['limitation']);
      if (result.window !== undefined) window(result.window);
    } else {
      textFields(input, ['locality', 'activity', 'mode']);
      requireValue(date(input.start) && date(input.end) && number(input.radiusKm));
      guidance(result.precautions);
      window(result.window);
      textFields(result, ['limitation']);
      requireValue(Array.isArray(result.destinations) && result.destinations.length <= 5);
      for (const value of result.destinations) {
        const place = record(value),
          hours = record(place.hours);
        textFields(place, ['id', 'name', 'optionId', 'fit', 'limitation']);
        requireValue(
          number(place.straightLineKm) &&
            date(place.retrievedAt) &&
            https(place.sourceUrl) &&
            https(place.mapsUrl) &&
            isOneOf(['public', 'restricted', 'unknown'], place.access) &&
            isOneOf(['open', 'closed', 'unknown'], hours.status) &&
            (hours.raw === null || typeof hours.raw === 'string'),
        );
      }
    }
  }
  if (result.generation === 'ai') requireValue(result.ai !== undefined);
  if (result.ai !== undefined) {
    const content = record(record(result.ai).content);
    requireValue(content.feature === (action === 'home-advice' ? 'home' : action));
    textFields(content, ['explanation']);
    requireValue(
      strings(content.actionIds) && content.actionIds.length > 0 && content.actionIds.length <= 5,
    );
    if (action === 'community') textFields(content, ['advisory']);
  }
}

/** AirPanel consumes the full forecast, unlike the compact evidence in feature results. */
export function readAirEvidenceResponse(body: unknown): AirEvidence {
  const result = record(record(body).result),
    forecast = record(result.forecast);
  textFields(result, ['locality']);
  textFields(forecast, ['model', 'source', 'unit', 'metric', 'temporalMeaning']);
  requireValue(
    (forecast.status === 'available' || forecast.status === 'stale') &&
      date(forecast.retrievedAt) &&
      date(forecast.validFrom) &&
      date(forecast.validUntil) &&
      https(forecast.sourceUrl) &&
      https(forecast.attributionUrl) &&
      Array.isArray(forecast.samples) &&
      forecast.samples.length >= 2 &&
      forecast.samples.length <= 49,
  );
  for (const value of forecast.samples) {
    const sample = record(value);
    requireValue(date(sample.time) && (sample.value === null || number(sample.value)));
  }
  return result as unknown as AirEvidence;
}

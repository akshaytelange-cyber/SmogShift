import { guidanceFor, type Scenario } from '../domain/guidance.ts';
export function communityInput(value: unknown) {
  if (!value || typeof value !== 'object') throw new Error('Invalid Community input');
  const data = value as Record<string, unknown>;
  const scenarios = ['construction-dust', 'waste-burning', 'vehicle-idling', 'cleaning-dust'];
  if (
    typeof data.scenario !== 'string' ||
    !scenarios.includes(data.scenario) ||
    typeof data.description !== 'string'
  )
    throw new Error('Invalid Community input');
  const description = data.description.replace(/\r\n?/g, '\n');
  if (
    !description.trim() ||
    [...description].length > 500 ||
    /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/u.test(description) ||
    (data.role !== undefined && !['resident', 'management', 'driver'].includes(String(data.role)))
  )
    throw new Error('Invalid Community input');
  return {
    scenario: data.scenario as Scenario,
    description,
    role: (data.role ?? null) as 'resident' | 'management' | 'driver' | null,
  };
}
export function prepareCommunity(value: unknown) {
  const input = communityInput(value);
  const guidance = guidanceFor({
    feature: 'community',
    scenario: input.scenario,
    role: input.role ?? undefined,
  });
  return {
    feature: 'community' as const,
    context: {
      userReported: input.description,
      role: input.role,
      scenario: input.scenario,
      reviewedActions: guidance.actions,
      advisoryPurpose:
        'Write a polite message ready for a community notice or group. Greet the reader and request a concrete reviewed action from the responsible party, tailored to the reported situation. Include necessary precautions, but never return only a warning. Do not claim the report is verified. The explanation should distinguish personal steps from requests to others.',
    },
    allowedActionIds: guidance.actions.map((action) => action.id),
  };
}
export function communityGuidance(value: unknown) {
  const input = communityInput(value);
  return {
    input,
    generation: 'general-guidance',
    guidance: guidanceFor({
      feature: 'community',
      scenario: input.scenario,
      role: input.role ?? undefined,
    }),
  };
}

/** Reviewed general guidance; never environmental measurements or live AI output. */
export const sources = {
  indoor: 'https://www.epa.gov/indoor-air-quality-iaq/care-your-air-guide-indoor-air-quality',
  cooking: 'https://www.epa.gov/indoor-air-quality-iaq/sources-indoor-particulate-matter-pm',
  filters: 'https://www.epa.gov/indoor-air-quality-iaq/guide-air-cleaners-home',
  dust: 'https://prana.cpcb.gov.in/assets/pdf/c_and_d_guidelines_1.pdf',
  idling: 'https://www.epa.gov/schools/idle-free-schools-toolkit-healthy-school-environment',
  waste: 'https://www.epa.gov/recycle/composting-home',
  burning: 'https://www.epa.gov/burnwise/backyard-recreational-fires',
  cleaning:
    'https://www.epa.gov/indoor-air-quality-iaq/biological-contaminants-and-indoor-air-quality',
  outdoor:
    'https://www.airnow.gov/sites/default/files/2023-03/air-quality-guide-for-particle-pollution_0.pdf',
} as const;

export interface Action {
  id: string;
  title: string;
  reason: string;
  actor: 'you' | 'management' | 'contractor' | 'maintenance' | 'driver';
  cost: 'no-purchase' | 'existing-equipment' | 'may-cost';
  condition: string;
  source: keyof typeof sources;
}

export interface GuidancePlan {
  kind: 'general-guidance' | 'precaution';
  actions: Action[];
  limitation: string;
  advisory?: string;
}

export type HomeActivity = 'airing-out' | 'cooking' | 'cleaning' | 'purifier' | 'general';
export type Scenario = 'construction-dust' | 'waste-burning' | 'vehicle-idling' | 'cleaning-dust';
export type GuidanceInput = (
  | {
      feature: 'home';
      activity: HomeActivity;
      equipment?: string[];
    }
  | { feature: 'community'; scenario: Scenario; role?: 'resident' | 'management' | 'driver' }
  | { feature: 'outdoor' }
) & { immediateDanger?: boolean };

const communityActions: Record<Scenario, Action[]> = {
  'construction-dust': [
    {
      id: 'dust-containment',
      title: 'Ask the contractor to contain dusty materials',
      reason: 'Covering materials and controlled dampening can reduce dust becoming airborne.',
      actor: 'contractor',
      cost: 'may-cost',
      source: 'dust',
      condition:
        'The contractor assesses site and electrical safety, runoff and appropriate water use. Residents should not enter the work area.',
    },
  ],
  'waste-burning': [
    {
      id: 'waste-segregation',
      title: 'Arrange segregated collection instead of burning waste',
      reason: 'Avoiding open burning avoids generating smoke from that disposal activity.',
      actor: 'management',
      cost: 'may-cost',
      source: 'burning',
      condition:
        'Use an authorised local collection route; do not approach an active fire or handle hazardous material.',
    },
    {
      id: 'waste-compost',
      title: 'Separate suitable organic waste for managed composting',
      reason: 'Appropriate food and garden material can be processed rather than burned.',
      actor: 'you',
      cost: 'may-cost',
      source: 'waste',
      condition:
        'Only use accepted materials and a suitable managed system; do not compost plastics, chemicals or mixed hazardous waste.',
    },
  ],
  'vehicle-idling': [
    {
      id: 'idling-engine',
      title: 'Switch off avoidable idling when safely parked',
      reason: 'Avoiding unnecessary engine running reduces emissions from that vehicle.',
      actor: 'driver',
      cost: 'no-purchase',
      source: 'idling',
      condition:
        'Only the driver controls the engine; preserve traffic, emergency and equipment safety. No mandatory time threshold or local legal claim is implied.',
    },
    {
      id: 'idling-queue',
      title: 'Ask management to organise pickup and waiting areas',
      reason: 'Coordinating waiting can reduce the need for prolonged idling.',
      actor: 'management',
      cost: 'no-purchase',
      source: 'idling',
      condition:
        'Discuss a practical voluntary arrangement; keep emergency and accessible access clear.',
    },
  ],
  'cleaning-dust': [
    {
      id: 'cleaning-damp',
      title: 'Ask maintenance to use controlled damp cleaning',
      reason: 'Avoiding dry sweeping can reduce resuspension of settled dust.',
      actor: 'maintenance',
      cost: 'existing-equipment',
      source: 'cleaning',
      condition:
        'Use suitable existing supplies if available; otherwise costs may apply. Prevent slips and keep electrical hazards dry. Ordinary settled dust only; not hazardous-material remediation.',
    },
  ],
};

const advisoryTemplates: Record<Scenario, string> = {
  'construction-dust':
    'Hello, could the site manager review the reported construction dust? Where suitable, please check material covers and contained handling, and arrange controlled dust suppression through the contractor. Thank you for helping keep shared surroundings cleaner.',
  'waste-burning':
    'Hello, could management review the reported waste burning and arrange an appropriate collection route instead? If suitable separated organic material and a managed composting option are available, these could be considered. Please leave active fires and hazardous material to qualified help. Thank you.',
  'vehicle-idling':
    'Hello, could drivers and management help reduce unnecessary engine idling while safely parked? Where practical, a coordinated waiting arrangement may help. Please preserve safety and operational needs. Thank you for considering this shared request.',
  'cleaning-dust':
    'Hello, could the cleaning team review the reported dust during common-area cleaning? Where surfaces and safety permit, damp wiping or mopping of ordinary settled dust may be a suitable alternative. Please check supplies and avoid slip or electrical hazards. Thank you.',
};

export function guidanceFor(input: GuidanceInput): GuidancePlan {
  if (input.immediateDanger)
    return {
      kind: 'precaution' as const,
      actions: [] as Action[],
      limitation:
        'Do not approach or handle the hazard. Seek appropriate local emergency or qualified help. Routine environmental guidance is not an emergency assessment.',
    };
  if (input.feature === 'outdoor')
    return {
      kind: 'general-guidance' as const,
      actions: [
        {
          id: 'outdoor-options',
          title: 'Consider a shorter outing, postponement or an appropriate indoor activity',
          reason:
            'You can adapt the activity when conditions or personal circumstances warrant caution.',
          actor: 'you',
          cost: 'no-purchase',
          source: 'outdoor',
          condition:
            'Indoor spaces are not automatically cleaner or accessible. Avoid assuming safety from any air-quality number; consider heat and necessary ventilation.',
        },
      ] satisfies Action[],
      limitation:
        'Numerical precaution thresholds are disabled pending provider-scale and averaging-period review. No safe-exposure or park-level claim is made.',
    };
  if (input.feature === 'community')
    return {
      kind: 'general-guidance' as const,
      advisory: advisoryTemplates[input.scenario],
      actions: communityActions[input.scenario].map((action) => ({
        ...action,
        actor:
          action.actor === 'driver' && input.role === 'driver' ? ('you' as const) : action.actor,
      })),
      limitation:
        'The scenario is user-reported; no station reading establishes its cause or impact. This is general guidance, not live AI inference.',
    };
  const actions: Action[] = [];
  if (input.activity === 'cooking' && input.equipment?.includes('outdoor-exhaust'))
    actions.push({
      id: 'cooking-exhaust',
      title: 'Use the kitchen exhaust that vents outdoors',
      reason: 'Removing emissions at the source can reduce cooking particles indoors.',
      actor: 'you',
      cost: 'existing-equipment',
      condition: 'Use only as designed; a recirculating hood is not outdoor ventilation.',
      source: 'cooking',
    });
  if (input.activity === 'cooking')
    actions.push({
      id: 'cooking-ventilation',
      title: 'Keep necessary ventilation while cooking',
      reason: 'Cooking can create particles and gases; ventilation helps remove indoor pollutants.',
      actor: 'you',
      cost: 'no-purchase',
      condition:
        'Consider outdoor conditions and safety; do not shut off essential appliance ventilation.',
      source: 'indoor',
    });
  if (input.activity === 'airing-out')
    actions.push({
      id: 'ventilation-context',
      title: 'Balance fresh air with outdoor conditions',
      reason:
        'Ventilation can remove indoor pollutants, while outdoor air can also bring pollution inside.',
      actor: 'you',
      cost: 'no-purchase',
      source: 'indoor',
      condition:
        'Consider necessary ventilation, indoor sources, weather and outdoor pollution. A regional forecast is conditional context, not a command to open or close windows.',
    });
  if (input.activity === 'cleaning')
    actions.push({
      id: 'cleaning-label',
      title: 'Follow cleaning-product instructions',
      reason: 'Reducing unnecessary products avoids adding avoidable indoor emissions.',
      actor: 'you',
      cost: 'no-purchase',
      source: 'indoor',
      condition:
        'Never mix household cleaners unless their labels explicitly direct it. Maintain the ventilation their labels require.',
    });
  if (input.activity === 'purifier' && input.equipment?.includes('purifier'))
    actions.push({
      id: 'purifier-manual',
      title: 'Use and maintain your existing purifier as instructed',
      reason:
        'Appropriate filtration can supplement source control; it does not remove every pollutant.',
      actor: 'you',
      cost: 'existing-equipment',
      source: 'filters',
      condition:
        'Follow the specific model instructions and filter condition; no invented setting or replacement schedule. Do not use ozone-generating devices.',
    });
  if (['general', 'purifier', 'airing-out'].includes(input.activity))
    actions.push({
      id: 'source-control',
      title: 'Reduce avoidable indoor pollution sources first',
      reason: 'Source control helps prevent emissions entering the room.',
      actor: 'you',
      cost: 'no-purchase',
      source: 'indoor',
      condition:
        'Prioritise avoidable smoke and unnecessary emitting products. This does not require buying equipment or replace essential ventilation.',
    });
  return {
    kind: 'general-guidance' as const,
    actions: actions.slice(0, 3),
    limitation:
      'Indoor air quality is not measured. This is reviewed general guidance, not live AI inference.',
  };
}

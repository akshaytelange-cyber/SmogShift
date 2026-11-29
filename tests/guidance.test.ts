import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { guidanceFor, sources } from '../src/domain/guidance.ts';

test('cooking with an outdoor exhaust uses existing equipment without claiming indoor AQI', () => {
  const plan = guidanceFor({
    feature: 'home',
    activity: 'cooking',
    equipment: ['outdoor-exhaust'],
  });
  assert.equal(plan.kind, 'general-guidance');
  assert.equal(plan.actions[0].id, 'cooking-exhaust');
  assert.equal(plan.actions[0].cost, 'existing-equipment');
  assert.ok(plan.actions.length <= 3);
  assert.match(plan.limitation, /not measured/);
});

test('reported immediate danger stops routine actions, and Outdoor makes no numerical health classification', () => {
  const emergency = guidanceFor({
    feature: 'community',
    scenario: 'waste-burning',
    immediateDanger: true,
  });
  assert.equal(emergency.kind, 'precaution');
  assert.equal(emergency.actions.length, 0);
  assert.match(emergency.limitation, /local emergency or qualified help/);
  const outdoor = guidanceFor({ feature: 'outdoor' });
  assert.equal(outdoor.kind, 'general-guidance');
  assert.match(outdoor.limitation, /thresholds are disabled/);
});

test('Community distinguishes personally controlled changes from responsible parties for every scenario', () => {
  for (const scenario of [
    'construction-dust',
    'waste-burning',
    'vehicle-idling',
    'cleaning-dust',
  ] as const) {
    const plan = guidanceFor({ feature: 'community', scenario });
    assert.equal(plan.kind, 'general-guidance');
    assert.ok(plan.actions.length > 0 && plan.actions.length <= 3);
    assert.ok(plan.actions.some((action) => action.actor !== 'you'));
    assert.ok(plan.actions.every((action) => action.source && action.condition));
    assert.match(plan.limitation, /user-reported/);
    assert.match(plan.advisory!, /^Hello/);
    assert.match(plan.advisory!, /if|where|suitable/i);
  }
  const idling = guidanceFor({ feature: 'community', scenario: 'vehicle-idling', role: 'driver' });
  assert.equal(idling.actions[0].actor, 'you');
  const burning = guidanceFor({ feature: 'community', scenario: 'waste-burning' });
  assert.ok(burning.actions.some((action) => /segregat/i.test(action.title)));
  assert.ok(!burning.actions.some((action) => /extinguish|confront/i.test(action.title)));
});

test('returned actions trace to the reviewed runtime source and action register', () => {
  const reviewed = readFileSync('docs/ENVIRONMENTAL_GUIDANCE.md', 'utf8');
  const plans = [
    ...(['airing-out', 'cooking', 'cleaning', 'purifier', 'general'] as const).map((activity) =>
      guidanceFor({ feature: 'home', activity, equipment: ['purifier', 'outdoor-exhaust'] }),
    ),
    ...(['construction-dust', 'waste-burning', 'vehicle-idling', 'cleaning-dust'] as const).map(
      (scenario) => guidanceFor({ feature: 'community', scenario }),
    ),
    guidanceFor({ feature: 'outdoor' }),
  ];
  for (const action of plans.flatMap((plan) => plan.actions)) {
    const mapping = reviewed.split('\n').find((line) => line.includes('`' + action.id + '`'));
    const sourceId = mapping?.match(/\/ (S\d+)/)?.[1];
    const sourceRow = reviewed.split('\n').find((line) => line.startsWith('| ' + sourceId + ' |'));
    assert.ok(
      sourceRow?.includes(sources[action.source]),
      `Unreviewed action/source pair ${action.id}/${action.source}`,
    );
  }
});

test('each approved household activity provides bounded sourced actions, conditional ventilation and equipment requirements', () => {
  for (const activity of ['airing-out', 'cooking', 'cleaning', 'purifier', 'general'] as const) {
    const plan = guidanceFor({ feature: 'home', activity });
    assert.ok(plan.actions.length > 0 && plan.actions.length <= 3);
    assert.ok(plan.actions.every((action) => action.source && action.condition));
    assert.ok(!plan.actions.some((action) => action.cost === 'existing-equipment'));
  }
  const ventilation = guidanceFor({ feature: 'home', activity: 'airing-out' });
  assert.match(ventilation.actions[0].condition, /indoor sources/);
  assert.match(ventilation.actions[0].condition, /outdoor/);
  const purifier = guidanceFor({ feature: 'home', activity: 'purifier', equipment: ['purifier'] });
  assert.equal(purifier.actions[0].id, 'purifier-manual');
});

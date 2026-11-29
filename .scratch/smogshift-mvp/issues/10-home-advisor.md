# 10: Complete contextual Smart Home Air Advisor

Status: ready-for-agent
Implementation: partial; mandatory validation outstanding
Priority: P0
Blocked by: 03, 04, 06
Approval: owner approved backlog, dependencies and autonomous implementation on 28 November 2026

## What to build

Help households choose practical steps for the selected activity with meaningful contextual GenAI.

## Scope and deliverables

Deliver five activities with no default, optional location and relevant equipment/sensitivity disclosure. Use verified evidence and reviewed actions for up to three initial actions, concise contextual explanations/cost qualifiers, conditional ventilation windows and expandable support. Reuse shared navigation/location and preserve all missing-data/error/limit states.

## Specification requirements

Home implementation, evidence/safety and approved journey. A03, A07, A11–A13, A16. Primary source is the SmogShift MVP implementation specification. Confirmed requirements remain binding. Proposed defaults are reversible and provider capabilities require live evidence.

## Acceptance criteria

- [x] All five activities submit and return useful advice with optional inputs skipped. Unknown equipment/sensitivities never silently become none.
- [ ] A live Free response reflects a material environmental/equipment difference. With reliable outdoor data, explain its actual influence on advice.
- [x] Ventilation windows use compatible regional evidence and reviewed conditional rules. No universal window instruction, indoor AQI, invented device settings or unverified health benefit.
- [x] Up to three initial actions prioritise practical low-cost steps. Missing location, stale/unavailable data or AI failure gives clearly labeled general guidance without claiming GenAI success.
- [x] Edits mark prior results stale for current inputs. Entry/disclosure/selection makes no provider call, and explicit update/retry uses persistent budgets.

## Required tests

Automated five-activity browser/Worker cases, conditional equipment/forecast fixtures, missing/stale/AI-limited states and safety boundaries. Manual live context-sensitive generation, keyboard/zoom and mobile action hierarchy review.

## Dependencies and blockers

Complete the listed blocking tickets first. A validation ticket may complete with a documented capability-disabled result and the approved fallback, except where the specification requires actual live evidence for release. Request provider enablement only with verified free terms and configured budgets. Never bypass persistent controls for live integration tests.

## Human intervention

Requires verified Gemini and environmental setup. Human action only for outstanding provider credentials.

## Definition of done

Acceptance criteria and relevant automated/manual tests have recorded outcomes. Deliver an independently verifiable slice, document any capability limitations and keep the app runnable. No credentials in source, logs or evidence. Preserve the approved Companion identity and registration-free flows. Record actual provider validations separately from fixtures. Zero expenditure, no paid fallback, and no automatic retries apply. At implementation completion update tracker status and append non-secret evidence/handoff notes under Comments. Draft publication approval alone never means implementation is complete.

## Comments

Created as a reviewable draft. Implementation has not started. Blocking edges are execution dependencies, separate from the triage label.


28 November: functional Home UI and counted Worker endpoint implemented; five activities with optional inputs skipped pass Worker tests. Browser cooking/cleaning guidance, input change label and narrow form checked. Environmental context and live material difference evidence remain outstanding; this ticket is incomplete.

Environmental integration checkpoint: selected optional locality obtains guarded cached regional forecast; fresh/stale/unavailable context and timestamps are displayed and supplied to counted Gemini. Unknown equipment is preserved; existing exhaust materially changes reviewed actions. Integrated fixture regression covers equipment/context, malicious output and stale states. Full live context-sensitive evidence and keyboard/zoom/mobile matrix remain incomplete.



28 November continuation: Activity-specific optional equipment now preserves each activity’s choices independently. Context-sensitive controlled integration tests pass. Actual 20:32 IST Home inference selected existing exhaust/necessary ventilation with input count=reserved=actual 636, output111/thinking0/total747. Environmental reasoning remains general; stronger material environmental influence/comparison is still unverified.

Controlled handover28November: current ordinary Worker/browser input/results captured and visually reviewed desktop/mobile after compact shared UI refinements. No additional live validation; material environmental influence gate remains open. See CLAUDE_HANDOVER.md. Implementation remains partial.

28 November (Claude Code): Airing-out now receives a conditional 12-hour comparative window from model-step evidence (or "similar"/unavailable), rendered as "If you can choose when to air out" with an essential-ventilation qualifier, and passed to Gemini as a digit-free day part so the explanation can state a concrete environmental influence. Tests in tests/journeys.test.ts and tests/forecast.test.ts. Live material-environment evidence still pending: harness case `home-airing` is ready for legitimate quota.

29November Codex: date-aware IST window labels implemented and separately inspected in labeled synthetic Home presentation. Actual normal Worker input/results fit desktop/narrow layouts. Full 44/44 suite passes. No new live environmental-influence evidence; existing live gate remains open under preserved quotas.

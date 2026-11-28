# 04: Establish reviewed action and precaution rules

Status: ready-for-agent
Implementation: complete (28 November 2026)
Priority: P0
Blocked by: None (can start immediately)
Approval: owner approved backlog, dependencies and autonomous implementation on 28 November 2026

## What to build

Give all three journeys useful evidence-backed actions and enforce safety before model wording is shown.

## Scope and deliverables

Curate a small authoritative action catalog covering four Community scenarios and five household activities, plus Outdoor precautions. Record source, review date, supported metric/averaging period, applicability and limitations. Define conditional ventilation and qualitative-impact language. Draft testable ranking/forecast rules from proposed defaults. This independently verifiable policy slice supplies the feature rules and fallback text.

## Specification requirements

Environmental evidence/safety, Home, Outdoor, Community and structured AI rules. A06–A08, A12–A13. Primary source is the SmogShift MVP implementation specification. Confirmed requirements remain binding. Proposed defaults are reversible and provider capabilities require live evidence.

## Acceptance criteria

- [x] Every action and safety rule has a primary authoritative source and explicit applicability. No invented medical threshold, quantified benefit, indoor AQI or event-to-station causation is introduced.
- [x] Rules distinguish personal actions and responsible parties, necessary ventilation and indoor sources, optional equipment and unknown sensitivity context.
- [x] Threshold-based precautions remain disabled until scale, averaging period and boundary behavior are reviewed. Unsupported conditions yield explicit uncertainty.
- [x] Conditional general guidance and community templates are clearly labeled. Ranking and forecast ties/missing data are deterministic and free of park-level AQI.

## Required tests

Automated table-driven policy cases, source/action-ID integrity, below/at/above reviewed boundaries, incompatible scales and missing context. Manual source review of the small catalog and hazardous-scenario/escalation wording.

## Dependencies and blockers

This ticket can start immediately after backlog approval. Request provider enablement only with verified free terms and configured budgets. Never bypass persistent controls for live integration tests.

## Human intervention

Human decision needed only if reliable guidance cannot cover a required scenario or a proposed default changes approved scope. Routine source review is agent work.

## Definition of done

Acceptance criteria and relevant automated/manual tests have recorded outcomes. Deliver an independently verifiable slice, document any capability limitations and keep the app runnable. No credentials in source, logs or evidence. Preserve the approved Companion identity and registration-free flows. Record actual provider validations separately from fixtures. Zero expenditure, no paid fallback, and no automatic retries apply. At implementation completion update tracker status and append non-secret evidence/handoff notes under Comments. Draft publication approval alone never means implementation is complete.

## Comments

Created as a reviewable draft. Implementation has not started. Blocking edges are execution dependencies, separate from the triage label.

28 November implementation evidence: `docs/ENVIRONMENTAL_GUIDANCE.md` records ten primary sources, their limitations, runtime source/action crosswalk, conditional templates and testable deterministic ranking defaults. `src/domain/guidance.ts` supplies bounded general guidance with actor/equipment conditions and an immediate-danger boundary; `src/domain/forecast.ts` compares only trusted, validated regional native intervals. No live provider is connected, no numeric precaution threshold is enabled, and fallback templates do not satisfy live GenAI acceptance. Ranking execution remains in destination/Outdoor tickets; this ticket delivers its required policy draft.

Validation: `node --test tests/guidance.test.ts tests/forecast.test.ts` passes seven tests including nine scenario/activity cases, source/action relationship integrity, hazards, missing/invalid/stale/tied forecasts, internal and edge gaps, deterministic minima and incompatible units. Strict typecheck, lint and build pass. Standards and Spec reviews performed independently and all findings resolved. Foundation D1 runtime failure is separately recorded and does not qualify as successful D1 or live inference validation. Triage label remains one of the configured five; the separate Implementation field records completion.


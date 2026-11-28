# 06: Validate Mumbai observations and regional forecast contracts

Status: ready-for-agent
Priority: P0
Blocked by: 02
Approval: owner approved backlog, dependencies and autonomous implementation on 28 November 2026

## What to build

Expose trustworthy Mumbai environmental context through the protected Worker before using it in advice.

## Scope and deliverables

Resolve CPCB Mumbai filtering, inspect stations, recency, pollutant fields/units, aggregate AQI semantics and source terms/quota. Evaluate OpenAQ only for a demonstrated gap. Validate Open-Meteo challenge-use terms, attribution, Mumbai intervals/resolution and forecast suitability. Build narrow normalized observation/forecast adapters and explicit capability/failure statuses through a guarded request. Establish freshness/cache defaults from real cadence.

## Specification requirements

Provider validation, evidence contracts and Home environmental loading. A02, A06–A07, A10, A12–A16. Primary source is the SmogShift MVP implementation specification. Confirmed requirements remain binding. Proposed defaults are reversible and provider capabilities require live evidence.

## Acceptance criteria

- [ ] Record non-secret timestamped representative Mumbai responses and distinguish sample reachability from successful Mumbai data validation.
- [ ] Display concentrations with verified units when aggregate Indian AQI is unavailable. Unknown/invalid values never become fabricated AQI or park measurements.
- [ ] Forecast model, index/metric, native/interpolated timing, spatial resolution and validity are explicit. Terms/attribution permit intended use before enablement.
- [ ] Each enabled call has configured request/unit/session/global caps, reserved before live testing. Terms or quota uncertainty leaves the affected provider disabled with an explicit validation outcome.
- [ ] At least one lawful free source can support real environmental context for release. A failed provider investigation documents the failure and usable alternate/fallback path without asserting full success.

## Required tests

Automated normalized-contract fixtures, stale/malformed/missing timestamps, pollutant-vs-index cases, scale separation and cache isolation. Manual quota-reserved CPCB/forecast live calls, terms review and representative Mumbai coverage check.

## Dependencies and blockers

Complete the listed blocking tickets first. A validation ticket may complete with a documented capability-disabled result and the approved fallback, except where the specification requires actual live evidence for release. Request provider enablement only with verified free terms and configured budgets. Never bypass persistent controls for live integration tests.

## Human intervention

Owner installs existing CPCB key securely. If a necessary free fallback needs registration/key provisioning, owner intervention is required.

## Definition of done

Acceptance criteria and relevant automated/manual tests have recorded outcomes. Deliver an independently verifiable slice, document any capability limitations and keep the app runnable. No credentials in source, logs or evidence. Preserve the approved Companion identity and registration-free flows. Record actual provider validations separately from fixtures. Zero expenditure, no paid fallback, and no automatic retries apply. At implementation completion update tracker status and append non-secret evidence/handoff notes under Comments. Draft publication approval alone never means implementation is complete.

## Comments

Created as a reviewable draft. Implementation has not started. Blocking edges are execution dependencies, separate from the triage label.


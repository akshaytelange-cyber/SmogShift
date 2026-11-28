# 07: Validate a usable attributed Mumbai destination set

Status: ready-for-agent
Priority: P0
Blocked by: None (can start immediately)
Approval: owner approved backlog, dependencies and autonomous implementation on 28 November 2026

## What to build

Give the Outdoor Planner real places with clear activity fit, access and hours uncertainty.

## Scope and deliverables

Prepare a small OSM Mumbai extract or verified curated entries with stable IDs, coordinates, provenance, activity mappings, access and opening-hours states. Verify ODbL/attribution and size. Provide a deterministic local discovery contract for one origin/radius without requiring live per-user Overpass calls.

## Specification requirements

Destination contracts, Outdoor rules and provider validation. A05, A10, A12. Primary source is the SmogShift MVP implementation specification. Confirmed requirements remain binding. Proposed defaults are reversible and provider capabilities require live evidence.

## Acceptance criteria

- [ ] Representative checked Mumbai localities return real parks/playgrounds/recreational candidates appropriate to supported activities, with limitations documented.
- [ ] Coordinates, stable IDs, provenance/access and activity compatibility are validated. Missing/ambiguous hours stay unknown and known closure is represented separately.
- [ ] The extract and attribution comply with applicable terms and stay within the repository budget. Curated replacements are source-backed.
- [ ] Fixtures prove deterministic radius/filter ordering, duplicates, restricted access, missing hours and no-result behavior. No destination receives invented AQI.

## Required tests

Automated schema/discovery/activity/radius/access/hours fixtures. Manual sample-place/map/source verification and license/size review. Any acquisition call obeys service policy and a documented conservative acquisition budget.

## Dependencies and blockers

This ticket can start immediately after backlog approval. Request provider enablement only with verified free terms and configured budgets. Never bypass persistent controls for live integration tests.

## Human intervention

No human needed for public data inspection. Owner input only if no lawful usable place set can meet the Mumbai scope.

## Definition of done

Acceptance criteria and relevant automated/manual tests have recorded outcomes. Deliver an independently verifiable slice, document any capability limitations and keep the app runnable. No credentials in source, logs or evidence. Preserve the approved Companion identity and registration-free flows. Record actual provider validations separately from fixtures. Zero expenditure, no paid fallback, and no automatic retries apply. At implementation completion update tracker status and append non-secret evidence/handoff notes under Comments. Draft publication approval alone never means implementation is complete.

## Comments

Created as a reviewable draft. Implementation has not started. Blocking edges are execution dependencies, separate from the triage label.


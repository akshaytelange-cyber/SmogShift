# 07: Validate a usable attributed Mumbai destination set

Status: ready-for-agent
Implementation: complete; source-backed subset with disclosed coverage limitations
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

- [x] Representative checked Mumbai localities return real parks/playgrounds/recreational candidates appropriate to supported activities, with limitations documented.
- [x] Coordinates, stable IDs, provenance/access and activity compatibility are validated. Missing/ambiguous hours stay unknown and known closure is represented separately.
- [x] The extract and attribution comply with applicable terms and stay within the repository budget. Curated replacements are source-backed.
- [x] Fixtures prove deterministic radius/filter ordering, duplicates, restricted access, missing hours and no-result behavior. No destination receives invented AQI.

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

28 November checkpoint: `src/domain/places.ts` and four fixture tests implement offline discovery with explicit curated activity suitability/evidence, access/hours filtering, unknown-field preservation, known-hours priority, 1/3/5 km radius validation, straight-line proximity, duplicate-ID handling, stable ordering and five-result cap. Fixtures are explicitly synthetic; they are not an application destination dataset. Source acquisition failed on sandbox DNS, and the one scoped escalation request was aborted; no retry or fallback host was used. No real destination IDs/coordinates/hours or locality coverage are claimed.

`docs/DESTINATION_VALIDATION.md` records primary source policy/license review, the exact bounded acquisition query, conservative two-attempt accounting and pending source/map/coverage checks. No data file was created. The next acquisition requires an explicitly allowed network request and a renewed conservative acquisition-budget decision. Do not treat fixture tests as real-place validation. All completion boxes remain unchecked.

Validation: all four discovery tests pass; typecheck, lint and build pass. Independent Standards review found no issues; Spec review identified generic parks being assumed jogging-compatible. Fixed with explicit activity lists and preserved activity-evidence qualifiers; walking-only-versus-jogging regression passes and re-review reports no outstanding findings. Real data acquisition, schema/provenance and manual map review remain blocking.


28 November resumed checkpoint: final acquisition succeeded; curated 17 real OSM ways with source URLs/tags, finite centers, provenance and ODbL notices into public/data/mumbai-places.json. Four locality sample source pages and maps manually checked. All access/hours uncertainty preserved; capped-extract and sparse-activity coverage documented in docs/DESTINATION_VALIDATION.md, with 1/3/5 km sample counts. Five tests pass including real-data schema/discovery and prior behavior fixtures. No user-time Overpass, routes or place AQI. Acquisition budget exhausted; no automatic refresh. Ticket 07 complete with disclosed small-subset limitations; 08 unblocked after 02.

# 09: Connect Home location and explicit environmental loading

Status: ready-for-agent
Priority: P0
Blocked by: 01, 06
Approval: owner approved backlog, dependencies and autonomous implementation on 28 November 2026

## What to build

Let visitors preserve a Mumbai locality and deliberately check environmental context before choosing a feature.

## Scope and deliverables

Complete the shared locality selector, consent-based geolocation/manual fallback and clear reset. Connect Check local air to guarded observation/forecast response. Preserve location and in-tab context across routes/browser history, label stale/prior-context data and keep all entries usable.

## Specification requirements

Shared UX, privacy/cache defaults and approved home. A01–A03, A13, A16. Primary source is the SmogShift MVP implementation specification. Confirmed requirements remain binding. Proposed defaults are reversible and provider capabilities require live evidence.

## Acceptance criteria

- [ ] No entry, idle, route return or location change triggers upstream refresh. Check local air submits once and displays sourced station and distinct regional forecast context.
- [ ] Denied location permission and unsupported coverage retain a usable manual path. No mandatory precise location or registration.
- [ ] Location persists across all screens as specified, reset clears device state without resetting server counters, and old evidence cannot appear current for a new locality.
- [ ] Three equally prominent Companion entries remain available through data error, partial/stale response and quota exhaustion. Bricolage/Figtree notices and approved illustrations are preserved.

## Required tests

Automated browser permission/manual selection, location-switch race, explicit loading, stale cache, history and reset cases. Manual 320 px/tablet/desktop keyboard, zoom and source disclosure review.

## Dependencies and blockers

Complete the listed blocking tickets first. A validation ticket may complete with a documented capability-disabled result and the approved fallback, except where the specification requires actual live evidence for release. Request provider enablement only with verified free terms and configured budgets. Never bypass persistent controls for live integration tests.

## Human intervention

Uses verified provider setup from 06. Manual device geolocation permission may require owner/browser interaction.

## Definition of done

Acceptance criteria and relevant automated/manual tests have recorded outcomes. Deliver an independently verifiable slice, document any capability limitations and keep the app runnable. No credentials in source, logs or evidence. Preserve the approved Companion identity and registration-free flows. Record actual provider validations separately from fixtures. Zero expenditure, no paid fallback, and no automatic retries apply. At implementation completion update tracker status and append non-secret evidence/handoff notes under Comments. Draft publication approval alone never means implementation is complete.

## Comments

Created as a reviewable draft. Implementation has not started. Blocking edges are execution dependencies, separate from the triage label.


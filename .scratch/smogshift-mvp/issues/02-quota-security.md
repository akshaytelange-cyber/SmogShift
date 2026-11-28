# 02: Enforce persistent budgets and anonymous request security

Status: ready-for-agent
Priority: P0
Blocked by: 01
Approval: owner approved backlog, dependencies and autonomous implementation on 28 November 2026

## What to build

Protect every future upstream attempt against overspending, concurrent requests and anonymous abuse.

## Scope and deliverables

Implement signed anonymous sessions, same-origin validation, input-size limits, privacy-safe errors, persistent provider/unit/window counters, atomic all-or-none reservation, scoped submission deduplication and persisted kill switch. Prove dispatch through a harmless fake provider at the outbound seam. Cover reset/retention and failures. Finalise reversible quota defaults from the spec without exceeding verified headroom.

## Specification requirements

Quotas, sessions/privacy and application boundaries. A12–A16. ADR-0003. Primary source is the SmogShift MVP implementation specification. Confirmed requirements remain binding. Proposed defaults are reversible and provider capabilities require live evidence.

## Acceptance criteria

- [ ] Concurrent requests cannot dispatch more units than the smallest remaining session/global/window cap. Failed partial reservations leave every counter unchanged.
- [ ] Restart and client reset preserve enforcement. Cookie tampering, expiry, cross-origin submission, session/IP caps and duplicate submission IDs behave as specified.
- [ ] Database errors or ambiguous commits cause zero new upstream dispatch. Kill-switch activation prevents newly authorised work and leaves already reserved/in-flight work counted.
- [ ] Gemini and Matrix proposed budgets, rolling throttles and daily/monthly periods are explicit configuration. Unknown provider accounting keeps that provider disabled.
- [ ] Token reservations include bounded provider-defined output/thinking usage where applicable. Timeout/ambiguous attempts retain reservations. Automatic retries and paid fallback remain disabled.

## Required tests

Automated actual local D1 concurrency tests, cap boundaries with controlled time, transaction rollback, deduplication, restart, expiry, tampering, reset, kill-switch race and failure injection. Manual limited/unavailable messages and sanitized-log review.

## Dependencies and blockers

Complete the listed blocking tickets first. A validation ticket may complete with a documented capability-disabled result and the approved fallback, except where the specification requires actual live evidence for release. Request provider enablement only with verified free terms and configured budgets. Never bypass persistent controls for live integration tests.

## Human intervention

No human needed for local fake-provider proof. Production concurrency confirmation needs the Free deployment and account access.

## Definition of done

Acceptance criteria and relevant automated/manual tests have recorded outcomes. Deliver an independently verifiable slice, document any capability limitations and keep the app runnable. No credentials in source, logs or evidence. Preserve the approved Companion identity and registration-free flows. Record actual provider validations separately from fixtures. Zero expenditure, no paid fallback, and no automatic retries apply. At implementation completion update tracker status and append non-secret evidence/handoff notes under Comments. Draft publication approval alone never means implementation is complete.

## Comments

Created as a reviewable draft. Implementation has not started. Blocking edges are execution dependencies, separate from the triage label.


# 02: Enforce persistent budgets and anonymous request security

Status: ready-for-agent
Implementation: complete locally (28 November 2026)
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

- [x] Concurrent requests cannot dispatch more units than the smallest remaining session/global/window cap. Failed partial reservations leave every counter unchanged.
- [x] Restart and client reset preserve enforcement. Cookie tampering, expiry, cross-origin submission, session/IP caps and duplicate submission IDs behave as specified.
- [x] Database errors or ambiguous commits cause zero new upstream dispatch. Kill-switch activation prevents newly authorised work and leaves already reserved/in-flight work counted.
- [x] Gemini and Matrix proposed budgets, rolling throttles and daily/monthly periods are explicit configuration. Unknown provider accounting keeps that provider disabled.
- [x] Token reservations include bounded provider-defined output/thinking usage where applicable. Timeout/ambiguous attempts retain reservations. Automatic retries and paid fallback remain disabled.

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


28 November checkpoint: implemented HMAC anonymous sessions and reset without quota reset, exact-origin writes, bounded streaming input, private errors, server-owned provider/unit configuration, atomic all-or-none D1 reservation events, shared provider pools, rolling/UTC windows, deduplication, keyed IP throttling, cleanup and persisted dual-gate kill switch. Default production registry is empty. No external provider dispatch is enabled.

Eight HTTP-boundary security tests use actual local D1: concurrent session/global ceilings, token/request rollback, inclusive UTC midnight, IP rolling limits across midnight, tampering/expiry/reset/size, provider/store failure, full runtime disposal/restart with disk persistence, committed-but-unacknowledged reservation and a DB trigger activating kill switch between reservation and dispatch. All 21 project tests pass; build/typecheck/lint and local migration pass. Kill-switch race test exposed trigger-inclusive changes metadata; reservation now uses RETURNING id to acknowledge its own row unambiguously. No retries/refunds or payload logging. Reviewed HTTP limited/unavailable responses through fixtures; full journey presentation remains downstream feature/quality work. docs/QUOTA_SECURITY.md records disabled Gemini/Matrix ceilings and unresolved unit validation. Production D1 confirmation remains 13, without weakening local acceptance.

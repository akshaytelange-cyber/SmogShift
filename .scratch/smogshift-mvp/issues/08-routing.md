# 08: Validate guarded HeiGIT Matrix estimates and fallback

Status: ready-for-agent
Implementation: complete with capability-disabled routing and approved local fallback
Priority: P1
Blocked by: 02, 07
Approval: owner approved backlog, dependencies and autonomous implementation on 28 November 2026

## What to build

Compare travel effort to real destinations while retaining a truthful fallback when routing is unavailable.

## Scope and deliverables

Verify current HeiGIT endpoint/auth/profiles, Basic free terms, attribution, quota renewal periods and request/element accounting. Use one origin and at most five destinations via Matrix V2. Normalize matching results by destination ID and implement missing/invalid result behavior. Finalise effective limits below real allowances.

## Specification requirements

Route contracts, Matrix budgets and Outdoor fallback. A05, A10, A13–A16. Primary source is the SmogShift MVP implementation specification. Confirmed requirements remain binding. Proposed defaults are reversible and provider capabilities require live evidence.

## Acceptance criteria

- [x] Quota-reserved Mumbai walking/driving samples produce sane mapped distance/duration with source, mode and retrieval time, or a recorded unavailable outcome.
- [x] Displayed 2,000 Directions and 500 Matrix totals are not presumed daily/monthly. Request/element cost and renewal periods govern actual persistent caps.
- [x] Proposed Matrix limits 5/minute, 50/day and 500/month are reduced if necessary. One-origin/five-destination fan-out, null cells, timeout and partial responses remain correctly associated.
- [x] Failure/disabled validation selects labeled straight-line distance and unavailable route time with Maps handoff. No automatic Directions or paid provider fallback.

## Required tests

Automated element-count boundaries, ID association, null/partial/malformed matrix and timeout fixtures through the reservation gateway. Manual budgeted Mumbai samples and current provider-account terms/quota review.

## Dependencies and blockers

Complete the listed blocking tickets first. A validation ticket may complete with a documented capability-disabled result and the approved fallback, except where the specification requires actual live evidence for release. Request provider enablement only with verified free terms and configured budgets. Never bypass persistent controls for live integration tests.

## Human intervention

Owner securely provisions existing Basic key and confirms account-only renewal/quota details when agent access is unavailable.

## Definition of done

Acceptance criteria and relevant automated/manual tests have recorded outcomes. Deliver an independently verifiable slice, document any capability limitations and keep the app runnable. No credentials in source, logs or evidence. Preserve the approved Companion identity and registration-free flows. Record actual provider validations separately from fixtures. Zero expenditure, no paid fallback, and no automatic retries apply. At implementation completion update tracker status and append non-secret evidence/handoff notes under Comments. Draft publication approval alone never means implementation is complete.

## Comments

Created as a reviewable draft. Implementation has not started. Blocking edges are execution dependencies, separate from the triage label.


28 November validation outcome: no existing HeiGIT key installed; hosted endpoint/auth/account reset and request/element accounting remain unverified. Public plans/terms redirect to HeiGIT account app without readable quotas. No live call was attempted and 500 displayed Matrix units are not assumed recurring. See docs/ROUTING_VALIDATION.md.

Implemented a signed same-origin route boundary with known place IDs, one-origin/five-destination limit, explicit mode, request/element reservation seam and typed normalization for future verified transports. Production registers no Matrix transport: disabled/error/limit returns labeled straight-line proximity, unknown route time and Maps handoff without precise origin. Source centers are not entrances. Actual-D1 fixture test proves element cap, ID/null association, unit conversion, invalid/duplicate/six-ID rejection and default zero-dispatch fallback. This is the ticket-permitted unavailable outcome, not live HeiGIT success. UI remains 11.

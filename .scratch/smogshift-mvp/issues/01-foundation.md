# 01: Run the Companion shell through Worker and D1

Status: ready-for-agent
Priority: P0
Blocked by: None (can start immediately)
Approval: owner approved backlog, dependencies and autonomous implementation on 28 November 2026

## What to build

Give developers and reviewers a runnable end-to-end foundation with the approved home shell and an observable D1-backed server response.

## Scope and deliverables

TypeScript React/Vite, one Worker, local D1 migrations and minimal task scripts. Show three feature entry points and approved assets/fonts with licence notices. Provide empty, loading and unavailable shell states without fabricated environmental values. Configure Free deployment and document exact human account steps. Exercise a harmless D1-backed local request with upstream access disabled.

## Specification requirements

Shared navigation/location and architecture contracts. A01, A03, A15, A17. ADR-0001. Primary source is the SmogShift MVP implementation specification. Confirmed requirements remain binding. Proposed defaults are reversible and provider capabilities require live evidence.

## Acceptance criteria

- [ ] A fresh checkout can start the UI and Worker locally using documented commands, apply D1 migrations and display a successful database-backed response.
- [ ] Home exposes all three approved entries without tabs or shortcut chips. Feature entry performs zero upstream calls.
- [ ] Configuration defaults block external dispatch. Placeholder environment documentation and ignore rules prevent real credentials entering source control.
- [ ] A Free Worker/D1 deployment procedure identifies account authentication and binding prerequisites without assuming resources exist.

## Required tests

Automated build/type validation and browser-to-Worker/D1 smoke with missing binding failure. Manual mobile/desktop shell inspection and fresh-start instructions.

## Dependencies and blockers

This ticket can start immediately after backlog approval. Request provider enablement only with verified free terms and configured budgets. Never bypass persistent controls for live integration tests.

## Human intervention

Human cloud authentication/resource creation is needed only for the first deployed rehearsal. Local work can proceed without credentials.

## Definition of done

Acceptance criteria and relevant automated/manual tests have recorded outcomes. Deliver an independently verifiable slice, document any capability limitations and keep the app runnable. No credentials in source, logs or evidence. Preserve the approved Companion identity and registration-free flows. Record actual provider validations separately from fixtures. Zero expenditure, no paid fallback, and no automatic retries apply. At implementation completion update tracker status and append non-secret evidence/handoff notes under Comments. Draft publication approval alone never means implementation is complete.

## Comments

Created as a reviewable draft. Implementation has not started. Blocking edges are execution dependencies, separate from the triage label.


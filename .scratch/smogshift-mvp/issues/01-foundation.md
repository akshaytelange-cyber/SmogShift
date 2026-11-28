# 01: Run the Companion shell through Worker and D1

Status: ready-for-agent
Implementation: complete; local runtime, D1 and browser validated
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

- [x] A fresh checkout can start the UI and Worker locally using documented commands, apply D1 migrations and display a successful database-backed response.
- [x] Home exposes all three approved entries without tabs or shortcut chips. Feature entry performs zero upstream calls.
- [x] Configuration defaults block external dispatch. Placeholder environment documentation and ignore rules prevent real credentials entering source control.
- [x] A Free Worker/D1 deployment procedure identifies account authentication and binding prerequisites without assuming resources exist.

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

28 November implementation checkpoint: Companion React shell, approved assets, manual locality selector, history navigation, Worker health route, D1 migration, Free-only local configuration, scripts and placeholder secrets are present. `npm run build`, `npm run typecheck` and `npm run lint` pass. Missing-binding HTTP test passes. Local D1 smoke test does not pass: Windows Application Control explicitly blocks official `@cloudflare/workerd-windows-64/bin/workerd.exe`; permitted execution outside the sandbox also failed. Do not retry or bypass this policy. Browser inspection of localhost was denied by the browser origin gate, so mobile/desktop and browser-to-Worker checks remain unverified. No completion boxes checked and dependent Ticket 02 is not treated as unblocked.

Human action: supply a development environment permitted to run Cloudflare's official local runtime, or have the responsible administrator review that specific executable against the machine's policy. Do not disable security controls. Then run `npm run db:migrate`, `npm test`, `npm run dev:worker` and `npm run dev`. Allow the local preview origin for the UI review, or manually inspect mobile/desktop and report results. Cloud credentials are not needed for these local checks. No public deployment or cloud resource creation is authorised yet.


28 November resumed checkpoint: owner resolved Smart App Control. Official workerd executes in this Codex executor (2026-11-27). Local migration succeeds; all 13 tests pass including actual local D1 and missing binding. Build/typecheck/lint pass. Wrangler local HTTP and browser database control return database ready with external APIs disabled. Browser inspected desktop, 768 px tablet and 320 px mobile; fixed header overflow by allowing wrapping and shrinking flex children, then rechecked without horizontal scrolling. All three entries, logo, explicit return and browser back preserve in-tab Dadar selection; feature screens disclose incomplete implementation. No feature provider dispatch exists. Broader keyboard, text zoom and real-device coverage remain Ticket 12 checks. README fresh-start and Free-only deployment prerequisites updated. Ticket 01 complete; Ticket 02 unblocked.

# 13: Deploy Free MVP and prove production release gates

Status: ready-for-agent
Priority: P0
Blocked by: 12
Approval: owner approved backlog, dependencies and autonomous implementation on 28 November 2026

## What to build

Provide a public working app with proven deployed cost controls and source integrity.

## Scope and deliverables

Provision/deploy only when implementation execution is authorised using existing Free account, static assets, Worker and D1. Apply migrations/bindings, secret values via protected mechanisms and fail-closed settings. Exercise migration, deployed D1 reservations, kill switch and normal flows. Create/prepare the public repository with complete license notices, size and secret checks.

## Specification requirements

Deployment and competition readiness. A10–A17. All three ADRs. Primary source is the SmogShift MVP implementation specification. Confirmed requirements remain binding. Proposed defaults are reversible and provider capabilities require live evidence.

## Acceptance criteria

- [ ] Public HTTPS URL loads directly and through refresh/history on mobile and desktop, with all three features and explicit results working.
- [ ] Verify Free plans and disabled paid billing, correct D1 binding and server-only secrets. Deployed budget/concurrency/kill-switch tests use counted requests with no bypass or unprotected test route.
- [ ] Each feature has real validated live GenAI evidence and real applicable environmental/places data. Record approved missing-hours/route/forecast limitations.
- [ ] Public repository and reachable history/artifacts are checked for secrets, and tracked deliverable stays strictly under 10 MB. Exclude build dependencies, caches and local/private configuration.
- [ ] All A01–A17 production-relevant checks pass, or report a specific blocking failure. Document deployment URL, operation/kill-switch/reset steps and rollback procedure.

## Required tests

Automated deployment build and gated production smoke using conservative persistent reservations. Manual mobile/desktop three-flow smoke, Free/billing dashboard check, repository history/size scan and operator runbook rehearsal.

## Dependencies and blockers

Complete the listed blocking tickets first. A validation ticket may complete with a documented capability-disabled result and the approved fallback, except where the specification requires actual live evidence for release. Request provider enablement only with verified free terms and configured budgets. Never bypass persistent controls for live integration tests.

## Human intervention

Yes. Owner may need to authenticate Cloudflare, create/bind Free resources, enter secrets, authorise public GitHub repository/remote/push and verify account billing state. No secret in chat. These actions are deferred to execution.

## Definition of done

Acceptance criteria and relevant automated/manual tests have recorded outcomes. Deliver an independently verifiable slice, document any capability limitations and keep the app runnable. No credentials in source, logs or evidence. Preserve the approved Companion identity and registration-free flows. Record actual provider validations separately from fixtures. Zero expenditure, no paid fallback, and no automatic retries apply. At implementation completion update tracker status and append non-secret evidence/handoff notes under Comments. Draft publication approval alone never means implementation is complete.

## Comments

Created as a reviewable draft. Implementation has not started. Blocking edges are execution dependencies, separate from the triage label.


28 November (Claude Code): Deployment prepared, not executed. `wrangler.jsonc` gains `env.production` (Worker `smogshift`, workers.dev on, preview URLs off, D1 `smogshift-prod` placeholder ID, EXTERNAL_API_ENABLED "false", GEMINI_MODEL var, hourly cleanup cron). Local `wrangler deploy --env production --dry-run` passes (about 75 KiB). Owner steps, enable/kill-switch/rollback commands and smoke checks: docs/DEPLOYMENT_RUNBOOK.md. All acceptance criteria remain open until the owner runs it.

29 November, about 03:00 IST (Claude Code, `claude-deployment`): preflight rechecked in the separate deploy workspace. `npm ci` from the reviewed lockfile, build, lint, 43/43 tests and production dry run (74.94 KiB) pass. Pattern secret scan of tracked files, all history and `dist` clean apart from labelled test fixtures. Official Free limits recorded in the runbook. Wrangler is not signed in; no Cloudflare resource exists. Runbook now covers the D1 `--location apac` hint, declining Wrangler's config auto-edit, the kill-switch check after migration, workers.dev subdomain naming and release ordering with Codex. All acceptance criteria remain open until the owner approves and runs the steps.

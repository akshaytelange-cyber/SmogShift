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

29 November, about 06:30 IST (Claude Code, owner-approved): **deployed with dispatch off.** URL https://smogshift.akshaytelange.workers.dev (the account's existing workers.dev subdomain; it can be renamed under Workers & Pages → Settings if a neutral name is preferred, which changes the URL). Version 2b5fe59f-b383-499b-bc63-7e97b8ec5934. D1 `smogshift-prod` (e5da8c42-abd6-44da-9a39-76038dd4f1e8, APAC) created; migrations 0001–0003 applied; `external_api_enabled=false` verified. `SESSION_SECRET` generated locally and piped in (never displayed); `GEMINI_API_KEY` awaits the owner at the hidden prompt. Smoke (dispatch off): `/`, `/outdoor`, unknown route refresh → 200 SPA; `/api/health` → `{"database":"ready","externalApis":"disabled"}`; CSP, X-Frame-Options DENY, nosniff, no-referrer present; browser runs of Community (construction dust), Outdoor (Bandra West, walking: three OSM places with straight-line distance, forecast honestly unavailable) and Home (airing out) each returned labelled "Reviewed general guidance / AI currently unavailable"; production reservations remained 0. Not yet done: phone check, live AI (step 8, waits for Codex validation and release approval), kill-switch rehearsal with dispatch on. Wrangler login used default OAuth scopes (includes billing:write); recommend `npx wrangler logout` once deployment work is finished.

29 November: owner decided to keep the existing workers.dev subdomain; the URL above is final.

29 November, about 07:15 IST (Claude Code, owner-approved): merged master bea74eb into claude-deployment (merge a1990ab; one append conflict in IMPLEMENTATION_PROGRESS.md kept both sections; wrangler.jsonc unchanged) and **redeployed with dispatch off** as version 7999fa7c-c857-4b1a-8702-3d27b22ecb8a (previous: 3baf0d54-451c-4a73-98ff-e5a2705ace6e, the rollback target). Pre-deploy: build, lint, 44/44 tests, dry run 75.01 KiB pass. Smoke: `/api/health` ready/disabled; `/`, `/outdoor`, `/home-air`, `/community` 200; served bundle matches the build; both secrets present; Outdoor with an explicit start one minute ahead returned labelled reviewed guidance with places (exercises the fcd0761 fix path); reservations 0, D1 switch false.

29 November, about 07:25 IST (Claude Code, owner-approved step 8): **live AI enabled in production.** `EXTERNAL_API_ENABLED="true"` deployed as version 40687fe0-1de7-4b54-9378-e0696bdfa50b; D1 `external_api_enabled=true`; `/api/health` enabled (and confirmed disabled with only the variable on). One live Community cleaning-dust check from the agent browser returned "AI-generated advice" with 2 counted requests (382 input tokens reserved). Kill switch rehearsed: off → health disabled, submission fell back with no new reservation; on → enabled. Evidence: evidence/production-enable-check.json. The owner's recording session is untouched. Master c54bbc9 (documentation only, accessibility deferrals) merges cleanly; not merged yet.

29 November, about 08:40 IST (Claude Code, owner-authorised final integration): merged master d4c8afb (Codex stopped, clean tree) into claude-deployment as d8d9fb9 without conflicts; production wrangler.jsonc, recording tooling and submission docs unchanged. 52/52 tests, typecheck, build with production UI guard, lint, whitespace, dry run (75.86 KiB) and secret scan pass. Both take scripts rehearsed against the merged local Worker (dispatch off). Controlled deploy: D1 kill switch set false, deployed version fd8d6e90-d45d-49fc-935f-662d23019ce0, health disabled; both take scripts run end to end against production in a separate smoke profile (all feature calls 200, labelled fallback, reservations stayed 2); kill switch restored true, health enabled, secrets present. Rollback target: 40687fe0-1de7-4b54-9378-e0696bdfa50b. Quotas, limits and billing unchanged.

# Deployment runbook (Ticket 13)

Prepared 28 November 2026; preflight rechecked 29 November (see below). **No Cloudflare command has been run yet.** Every command that touches Cloudflare is an owner step and needs explicit approval. No paid plan, billing change or paid fallback. Never paste secret values into chat, tickets or files.

Production uses `env.production` in `wrangler.jsonc`: Worker name `smogshift`, free `*.workers.dev` address, preview URLs off, D1 database `smogshift-prod`, `EXTERNAL_API_ENABLED="false"` for the first deploy. Local development is unchanged.

Verified locally: `npx wrangler deploy --env production --dry-run` compiles; upload about 75 KiB (Free limit 3 MiB); bindings `DB`, `ASSETS`, `EXTERNAL_API_ENABLED`, `GEMINI_MODEL`. `public/_headers` adds CSP and security headers to static assets.

## Safety model

Outbound calls need **both** gates: the `EXTERNAL_API_ENABLED` variable (`"true"` needs a redeploy) **and** the D1 setting `external_api_enabled='true'` (migration default `'false'`). The D1 setting is the instant kill switch. Missing `SESSION_SECRET` or a D1 failure fails closed. All quota counters live in the production D1 and survive restarts. Production caps equal local caps (`src/server/gemini.ts`, `src/server/environment.ts`). The Gemini key's provider allowance (Free: 15 RPM, 500 RPD) is shared with local validation if the same key is used.

## Owner steps

Run from the repository folder in PowerShell.

1. **Check the account is on Workers Free with no paid plan** (Cloudflare dashboard → Billing / Workers plan). Stop if a paid plan or payment prompt appears.
2. **Sign in:** `npx wrangler login`. A browser tab opens on dash.cloudflare.com; check the account, then click **Allow** yourself (an agent must not grant OAuth consent). Back in PowerShell, `npx wrangler whoami` must show the intended account email and account ID. If several accounts are listed, tell the agent which account ID to use.
3. **Create the database:** `npx wrangler d1 create smogshift-prod --location apac` (`apac` is a placement hint nearest Mumbai). If Wrangler asks "Would you like Wrangler to add it on your behalf?", answer **No**: it would edit the local section, not `env.production`. Copy the printed `database_id` (an identifier, not a secret; it may be shared with the agent) into `env.production.d1_databases[0].database_id` in `wrangler.jsonc`, replacing `00000000-0000-0000-0000-00000000beef`, then rerun `npx wrangler deploy --env production --dry-run` to confirm it compiles.
4. **Apply migrations:** `npx wrangler d1 migrations apply smogshift-prod --env production --remote`. Confirm the listed migrations are 0001–0003 and answer `y`. Then verify the kill switch defaults off: `npx wrangler d1 execute smogshift-prod --env production --remote --command "SELECT key, value FROM app_settings"` must show `external_api_enabled | false`.
5. **Build and deploy (dispatch off):** `npm run build`, then `npx wrangler deploy --env production`. On an account with no Workers yet, Wrangler may ask you to register a `workers.dev` subdomain: it is free and becomes part of the public URL, so choose a neutral name (for example `smogshift`), not a personal or employer name. Note the printed `https://smogshift.<subdomain>.workers.dev` URL.
6. **Set secrets** (values never displayed):
   - Session secret, generated locally and piped straight in:
     `node -e "process.stdout.write(require('crypto').randomBytes(48).toString('base64url'))" | npx wrangler secret put SESSION_SECRET --env production`
   - Gemini key: `npx wrangler secret put GEMINI_API_KEY --env production`, then paste the key at the prompt.
   CPCB and HeiGIT keys are not needed (both capabilities are disabled).
7. **Smoke test with dispatch off:** open the URL on desktop and phone. Check that refresh and back work, and that all three features return labelled "Reviewed general guidance". `https://…/api/health` should report `externalApis: disabled`.
8. **Enable live AI and forecast** (only when ready to validate or record):
   - In `wrangler.jsonc` set `env.production.vars.EXTERNAL_API_ENABLED` to `"true"`, then `npm run build` and `npx wrangler deploy --env production`.
   - `npx wrangler d1 execute smogshift-prod --env production --remote --command "UPDATE app_settings SET value='true' WHERE key='external_api_enabled'"`
   - `/api/health` should now report `enabled`.
9. **Kill switch (instant):** `npx wrangler d1 execute smogshift-prod --env production --remote --command "UPDATE app_settings SET value='false' WHERE key='external_api_enabled'"`. Turning it back on never clears counters.
10. **Rollback:** `npx wrangler deployments list --env production`, then `npx wrangler rollback --env production`.
11. **Read-only usage check:** `npx wrangler d1 execute smogshift-prod --env production --remote --command "SELECT COUNT(*) AS reservations FROM reservations"`.

## Preflight verified 29 November 2026 (about 03:00 IST, Claude Code, branch claude-deployment)

- Workspace `SmogShift-Deploy`, branch `claude-deployment`, clean at 4f8eff0.
- `npm ci` from the lockfile: 242 locked packages, all from registry.npmjs.org with integrity hashes. Install scripts in the tree: esbuild and workerd (link their prebuilt platform binary) and fsevents (macOS only). npm 11 skipped the two postinstalls because they are not on its allowlist; the platform binaries arrive as optional packages, and build, tests and dry run work without the scripts (the README already recommends `npm ci --ignore-scripts`).
- `npm run build` (strict typecheck, Vite, production UI guard): pass. `npm run lint`: pass. `npm test`: 43/43 pass, none skipped.
- `npx wrangler deploy --env production --dry-run`: pass, 74.94 KiB total (gzip 19.34 KiB); bindings `DB (smogshift-prod)`, `ASSETS`, `EXTERNAL_API_ENABLED="false"`, `GEMINI_MODEL`.
- Wrangler: not signed in (owner step 2).
- Secret scan: key-shaped patterns across tracked files, every reachable commit and `dist` found only labelled test-fixture strings in `tests/` and `scripts/browser-fixture.ts`. No `.dev.vars`, `.env`, cookie or key file was ever committed. Commit identities are placeholders (`Codex <codex@local>`, `Claude Code <claude-code@local>`). Tracked files about 0.84 MB. (Exact-value matching against real secrets needs the owner's `.dev.vars`, which was deliberately not copied here; Codex's earlier exact-match audit is in `evidence/privacy-audit.json`.)
- `wrangler secret put` trims trailing whitespace from piped input, so the PowerShell pipe in step 6 does not store a stray newline.

### Free plan limits (official docs, read 29 November 2026)

| Limit | Free allowance | SmogShift impact |
|---|---|---|
| Worker requests | 100,000/day, reset 00:00 UTC; over the limit returns error 1027, no charge | API calls only; static assets are served free |
| CPU time | 10 ms per request; over returns error 1102 | Work is mostly I/O (D1, fetch), which does not count |
| Subrequests | 50 per request | At most a forecast fetch and two Gemini calls |
| Cron triggers | 5 per account | Uses 1 (hourly cleanup) |
| Workers Logs | 200,000 events/day | Observability is disabled in `wrangler.jsonc` (inherited by production) |
| D1 | 5 M rows read/day, 100,000 rows written/day, 500 MB per database, 10 databases; over the daily limit queries error until 00:00 UTC, no charge | Uses 1 database; quota counters and cache are small |

Sources: developers.cloudflare.com/workers/platform/limits, /workers/platform/pricing, /d1/platform/limits, /d1/platform/pricing. The owner confirmed on the dashboard: Workers Free, 100,000 daily requests, 200,000 observability events, no existing applications. Before step 3, also confirm Billing shows no paid subscription or payment prompt. Note: from 1 December 2026 Workers Logs move to Cloudflare Observability pricing; with observability disabled this does not affect SmogShift, but recheck if logs are ever enabled.

## Release order with Codex's validation

1. Codex finishes application fixes on `master`; the owner decides which commit ships. Deployment config lives on `claude-deployment`; neither agent merges.
2. Steps 1–7 (deploy with dispatch **off**) may run as soon as the owner approves cloud resources and public deployment. This uses no Gemini quota.
3. If Codex's fixes land after the first deploy, rebuild that commit with this branch's `wrangler.jsonc` and redeploy (step 5 only). D1 data and secrets are kept across deploys.
4. Step 8 (enable dispatch) only after release approval **and** when Codex has finished live validation, because both use the same Gemini key's provider allowance (15 RPM, 500 RPD).

## After deploying

- Record the URL, deployment time and smoke results (no secrets) in Ticket 13 and IMPLEMENTATION_PROGRESS.md.
- The demo should use one browser session within the caps (docs/DEMO_SUBMISSION_GUIDE.md). Do not clear cookies or open new sessions to gain allowance.
- GitHub publication and competition submission are separate approvals (Ticket 14).

## Deployment record

29 November, about 06:30 IST (Claude Code, owner-approved): **deployed with dispatch off.** URL https://smogshift.akshaytelange.workers.dev (the account's existing workers.dev subdomain; it can be renamed under Workers & Pages → Settings if a neutral name is preferred, which changes the URL). Version 2b5fe59f-b383-499b-bc63-7e97b8ec5934. D1 `smogshift-prod` (e5da8c42-abd6-44da-9a39-76038dd4f1e8, APAC) created; migrations 0001–0003 applied; `external_api_enabled=false` verified. `SESSION_SECRET` generated locally and piped in (never displayed); `GEMINI_API_KEY` awaits the owner at the hidden prompt. Smoke (dispatch off): `/`, `/outdoor`, unknown route refresh → 200 SPA; `/api/health` → `{"database":"ready","externalApis":"disabled"}`; CSP, X-Frame-Options DENY, nosniff, no-referrer present; browser runs of Community (construction dust), Outdoor (Bandra West, walking: three OSM places with straight-line distance, forecast honestly unavailable) and Home (airing out) each returned labelled "Reviewed general guidance / AI currently unavailable"; production reservations remained 0. Not yet done: phone check, live AI (step 8, waits for Codex validation and release approval), kill-switch rehearsal with dispatch on. Wrangler login used default OAuth scopes (includes billing:write); recommend `npx wrangler logout` once deployment work is finished.

29 November, about 07:15 IST (Claude Code, owner-approved): merged master bea74eb into claude-deployment (merge a1990ab; one append conflict in IMPLEMENTATION_PROGRESS.md kept both sections; wrangler.jsonc unchanged) and **redeployed with dispatch off** as version 7999fa7c-c857-4b1a-8702-3d27b22ecb8a (previous: 3baf0d54-451c-4a73-98ff-e5a2705ace6e, the rollback target). Pre-deploy: build, lint, 44/44 tests, dry run 75.01 KiB pass. Smoke: `/api/health` ready/disabled; `/`, `/outdoor`, `/home-air`, `/community` 200; served bundle matches the build; both secrets present; Outdoor with an explicit start one minute ahead returned labelled reviewed guidance with places (exercises the fcd0761 fix path); reservations 0, D1 switch false.

29 November, about 07:25 IST (Claude Code, owner-approved step 8): **live AI enabled in production.** `EXTERNAL_API_ENABLED="true"` deployed as version 40687fe0-1de7-4b54-9378-e0696bdfa50b; D1 `external_api_enabled=true`; `/api/health` enabled (and confirmed disabled with only the variable on). One live Community cleaning-dust check from the agent browser returned "AI-generated advice" with 2 counted requests (382 input tokens reserved). Kill switch rehearsed: off → health disabled, submission fell back with no new reservation; on → enabled. Evidence: evidence/production-enable-check.json. The owner's recording session is untouched. Master c54bbc9 (documentation only, accessibility deferrals) merges cleanly; not merged yet.

29 November, about 08:40 IST (Claude Code, owner-authorised final integration): merged master d4c8afb (Codex stopped, clean tree) into claude-deployment as d8d9fb9 without conflicts; production wrangler.jsonc, recording tooling and submission docs unchanged. 52/52 tests, typecheck, build with production UI guard, lint, whitespace, dry run (75.86 KiB) and secret scan pass. Both take scripts rehearsed against the merged local Worker (dispatch off). Controlled deploy: D1 kill switch set false, deployed version fd8d6e90-d45d-49fc-935f-662d23019ce0, health disabled; both take scripts run end to end against production in a separate smoke profile (all feature calls 200, labelled fallback, reservations stayed 2); kill switch restored true, health enabled, secrets present. Rollback target: 40687fe0-1de7-4b54-9378-e0696bdfa50b. Quotas, limits and billing unchanged.

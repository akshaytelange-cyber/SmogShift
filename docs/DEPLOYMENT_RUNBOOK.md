# Deployment runbook (Ticket 13)

Prepared 28 November 2026. **Nothing here has been run.** Every command that touches Cloudflare is an owner step and needs explicit approval. No paid plan, billing change or paid fallback. Never paste secret values into chat, tickets or files.

Production uses `env.production` in `wrangler.jsonc`: Worker name `smogshift`, free `*.workers.dev` address, preview URLs off, D1 database `smogshift-prod`, `EXTERNAL_API_ENABLED="false"` for the first deploy. Local development is unchanged.

Verified locally: `npx wrangler deploy --env production --dry-run` compiles; upload about 75 KiB (Free limit 3 MiB); bindings `DB`, `ASSETS`, `EXTERNAL_API_ENABLED`, `GEMINI_MODEL`. `public/_headers` adds CSP and security headers to static assets.

## Safety model

Outbound calls need **both** gates: the `EXTERNAL_API_ENABLED` variable (`"true"` needs a redeploy) **and** the D1 setting `external_api_enabled='true'` (migration default `'false'`). The D1 setting is the instant kill switch. Missing `SESSION_SECRET` or a D1 failure fails closed. All quota counters live in the production D1 and survive restarts. Production caps equal local caps (`src/server/gemini.ts`, `src/server/environment.ts`). The Gemini key's provider allowance (Free: 15 RPM, 500 RPD) is shared with local validation if the same key is used.

## Owner steps

Run from the repository folder in PowerShell.

1. **Check the account is on Workers Free with no paid plan** (Cloudflare dashboard → Billing / Workers plan). Stop if a paid plan or payment prompt appears.
2. **Sign in:** `npx wrangler login`, then `npx wrangler whoami` to confirm the intended account.
3. **Create the database:** `npx wrangler d1 create smogshift-prod`. Copy the printed `database_id` (an identifier, not a secret) into `env.production.d1_databases[0].database_id` in `wrangler.jsonc`, replacing `00000000-0000-0000-0000-00000000beef`.
4. **Apply migrations:** `npx wrangler d1 migrations apply smogshift-prod --env production --remote`.
5. **Build and deploy (dispatch off):** `npm run build`, then `npx wrangler deploy --env production`. Note the printed `https://smogshift.<subdomain>.workers.dev` URL.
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

## After deploying

- Record the URL, deployment time and smoke results (no secrets) in Ticket 13 and IMPLEMENTATION_PROGRESS.md.
- The demo should use one browser session within the caps (docs/DEMO_SUBMISSION_GUIDE.md). Do not clear cookies or open new sessions to gain allowance.
- GitHub publication and competition submission are separate approvals (Ticket 14).

# SmogShift

Mumbai air-quality decision support using the approved Companion design.

## Local development

Use Node 26 and npm. Run `npm ci --ignore-scripts`, `node scripts/init-local.mjs`, `npm run build` and `npm run db:migrate`. The initializer creates a private random signing secret without printing it and preserves any existing `.dev.vars`. Start `npm run dev:worker` and open `http://localhost:8787` for built assets and API. For UI hot reload, also start `npm run dev` and use its printed Vite address. All external APIs are disabled initially. Restart Wrangler after changing `.dev.vars`; its bindings may not reload automatically.

Run npm run typecheck, npm run lint and npm test for validation. Local D1 uses Wrangler/Miniflare and persists under ignored .wrangler state. The configured database ID is a local placeholder. It does not identify a cloud database.

Validated in the Codex Windows executor on 28 November 2026: official workerd 2026-11-27, local D1 migration, Worker HTTP smoke and browser-to-Worker database check all pass. The previous Application Control blocker is resolved. No cloud credentials or public deployment were used.

The Vite build uses the official Rollup WebAssembly package because the native module was blocked. Dependencies are pinned by package-lock.json. Miniflare follows the runtime version used by Wrangler; it is development tooling, not application infrastructure.

## Private configuration

Copy .env.example to ignored .dev.vars and enter values locally. Never paste keys into chat, tickets, source or screenshots. Live providers stay disabled until their validation and persistent budget controls pass. Public deployment requires owner approval.

Owner-only credential steps, when the relevant ticket is unblocked: open the ignored .dev.vars locally, paste each dedicated SmogShift provider key directly from its own dashboard, and provide a cryptographically random session-signing secret generated locally. Keep EXTERNAL_API_ENABLED=false. Gemini model gemini-3.5-flash-lite, Free eligibility and separately reserved full-input counting were validated locally; see docs/GEMINI_VALIDATION.md. Provider-specific validation and quota gates still apply; keys alone never enable dispatch. No key values are needed in chat. Persistent quota enforcement is implemented and tested against local D1; provider validation still gates every live adapter. See [quota security](docs/QUOTA_SECURITY.md) for limits, session/reset semantics, retention and the operator kill switch.

## Future Free deployment

After approval, the owner authenticates Wrangler with Cloudflare, creates one D1 database on the Free plan, replaces the placeholder database identifier, binds DB and applies remote migrations. Enter secret values using Cloudflare secret bindings. Build the static assets and explicitly deploy after approval. Keep paid billing disabled, confirm all resource plans, test the kill switch and retain a rollback deployment. No public cloud resource is created by local commands ending in --local.

## Current capabilities

Home preserves a checked Mumbai area for seven days, supports an explicit device-location suggestion/manual fallback, and checks regional air information only on request. A guarded real CAMS-global PM2.5 forecast has been validated locally; station observations and in-app route estimates remain unavailable. Community, Home Air Advisor and Outdoor Planner have working local forms, sourced general guidance and guarded Gemini integration. Community has actual structured/token-accounting evidence but its complete four-scenario qualitative acceptance is pending; One actual exhaust-aware Home inference has passed schema/accounting; stronger environmental influence/comparison and an accepted Outdoor live response remain pending. Dispatch gates default off, so a fresh checkout shows a useful unavailable state until deliberately enabled after validation. Previous evidence stays tied to its submitted area, and reset clears device choices without resetting persistent usage limits.

The 17-place source-backed subset and ODbL notices are available under `public/data`. `/api/routes` provides labeled straight-line/Maps fallback; no Matrix transport is enabled. Gemini uses separate quota reservations for full-input counting and generation, strict locally validated JSON and no paid fallback. Normal local external dispatch remains off; fixtures are never live evidence. See [implementation progress](.scratch/smogshift-mvp/IMPLEMENTATION_PROGRESS.md), [environment validation](docs/ENVIRONMENT_VALIDATION.md), [routing outcome](docs/ROUTING_VALIDATION.md) and [browser validation](docs/BROWSER_VALIDATION.md) for actual capability limits.

For synthetic browser regression only, run `node scripts/browser-fixture.ts` after building and open its loopback address. A visible test banner distinguishes fixtures from real environmental evidence. Do not deploy this test server. Development builds expose an explicit database status control; built consumer screens keep those diagnostics out of the task flow. See [functional AI verification](docs/FUNCTIONAL_AI_VALIDATION.md) and [quality ledger](docs/QUALITY_VALIDATION.md).

Fonts currently load from Google Fonts and fall back to system sans. Source font notices are retained in the design documentation. Illustrations come from the approved exported Companion artwork.

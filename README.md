# SmogShift

Mumbai air-quality decision support using the approved Companion design.

## Local development

Use Node 26 and npm. Run npm ci with install scripts disabled, then npm run build and npm run db:migrate. Start npm run dev:worker in one terminal and npm run dev in another. Open the Vite address printed by the terminal. The Worker serves API requests on localhost port 8787. All external APIs are disabled initially.

Run npm run typecheck, npm run lint and npm test for validation. Local D1 uses Wrangler/Miniflare and persists under ignored .wrangler state. The configured database ID is a local placeholder. It does not identify a cloud database.

Current machine limitation: Windows Application Control blocks the official Cloudflare workerd executable. The static build works, but local D1 migrations and its smoke test cannot run here. Do not bypass this policy or treat the test as passing. Use a development environment permitted to run the official runtime, then repeat the documented checks. Browser review of localhost also requires the app's local-origin permission. These remain incomplete foundation gates.

The Vite build uses the official Rollup WebAssembly package because the native module was blocked. Dependencies are pinned by package-lock.json. Miniflare follows the runtime version used by Wrangler; it is development tooling, not application infrastructure.

## Private configuration

Copy .env.example to ignored .dev.vars and enter values locally. Never paste keys into chat, tickets, source or screenshots. Live providers stay disabled until their validation and persistent budget controls pass. Public deployment requires owner approval.

Owner-only credential steps, when the relevant ticket is unblocked: open the ignored .dev.vars locally, paste each dedicated SmogShift provider key directly from its own dashboard, and provide a cryptographically random session-signing secret generated locally. Keep EXTERNAL_API_ENABLED=false. Exact Gemini model ID, Free eligibility and provider accounting still need validation; do not guess them or enable live access merely because keys exist. No key values are needed in chat. Persistent quota enforcement is not implemented yet, so no provider calls are authorised through this foundation.

## Future Free deployment

After approval, the owner authenticates Wrangler with Cloudflare, creates one D1 database on the Free plan, replaces the placeholder database identifier, binds DB and applies remote migrations. Enter secret values using Cloudflare secret bindings. Build the static assets and explicitly deploy after approval. Keep paid billing disabled, confirm all resource plans, test the kill switch and retain a rollback deployment. No public cloud resource is created by local commands ending in --local.

## Current capabilities

The foundation displays the approved home shell and feature entry points. Provider measurements and feature recommendations are unavailable until integrations pass. The local development status control checks the database explicitly.

Fonts currently load from Google Fonts and fall back to system sans. Source font notices are retained in the design documentation. Illustrations come from the approved exported Companion artwork.

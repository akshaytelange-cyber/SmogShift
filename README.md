# SmogShift

**Small, practical air-quality decisions for Mumbai, explained by GenAI and grounded in real data.**

SmogShift is a mobile-first web app for PromptWars Virtual Challenge 6. It helps people in Mumbai decide *when and where* to be active outdoors, *what to do at home* about air, and *how to ask others* to fix a local pollution source. It needs no account and no daily schedule entry: pick an area, pick what you want to do, get an answer.

- **Live app:** https://smogshift.akshaytelange.workers.dev
- **Demo video (3:21, narrated):** https://youtu.be/-GhyKEbHlys · transcript: [docs/DEMO_TRANSCRIPT_V2.md](docs/DEMO_TRANSCRIPT_V2.md)
- **LinkedIn post:** https://www.linkedin.com/feed/update/urn:li:activity:7532726272322527232/
- **Status of each claim:** see [Verification status](#verification-status). Nothing below is described as working unless it has been checked.

## Engineering quality and validation (V1.1)

Measured on the release candidate; details, scope and raw numbers are in the [V1.1 quality report](docs/quality/V1.1_QUALITY_REPORT.md).

| Check | Result |
|---|---|
| Automated tests | **68**: 56 Node tests ([tests/](tests)) and 12 browser/fixture tests ([tests/ui/](tests/ui)) |
| Coverage of Node-tested modules | 99.92% lines; 93.31–93.42% branches (varies slightly by run). React components are exercised by the browser tests, not counted here |
| Browser suite stability | 10 consecutive runs, all 12 tests passing |
| Visual regression vs the submitted V1.0 | 22/22 states (11 desktop, 11 mobile) matched pixel-for-pixel in each of 3 strict comparison runs |
| Accessibility (axe-core, WCAG 2.0–2.2 A/AA rules) | 0 violations across 10 page states, plus a settled scenario-chip audit |
| TypeScript | `strict` plus 4 extra checks: `noUnusedLocals`, `noUnusedParameters`, `noImplicitReturns`, `noFallthroughCasesInSwitch` |
| Formatting | Prettier; multi-statement source lines reduced from 105 to 0 |
| Dependencies | No new runtime dependencies (runtime: React and React DOM only) |
| Release checks | Format, typecheck, lint, production build and Worker dry run all pass |

### Testing strategy

| Layer | What is tested | Where |
|---|---|---|
| Domain logic | Forecast windows, place ranking, straight-line distance, reviewed guidance eligibility | [forecast](tests/forecast.test.ts), [places](tests/places.test.ts), [guidance](tests/guidance.test.ts), [routing](tests/routing.test.ts) |
| Input and output validation | Request validation for all three features; Gemini output rejection (unknown actions, digits, medical or benefit claims); browser-side response shape checks | [input-validation](tests/input-validation.test.ts), [gemini](tests/gemini.test.ts), [response-validation](tests/response-validation.test.ts), [advice-client](tests/advice-client.test.ts) |
| API and Worker integration | Full Worker requests against a real local D1, per feature | [journeys](tests/journeys.test.ts), [home-advisor](tests/home-advisor.test.ts), [outdoor](tests/outdoor.test.ts), [community](tests/community.test.ts), [worker-edges](tests/worker-edges.test.ts) |
| Security and quotas | Signed sessions, origin checks, body limits, kill switch, persistent caps across restarts, concurrent reservations, UTC and rolling-day boundaries | [security](tests/security.test.ts), [foundation](tests/foundation.test.ts) |
| Rendered browser interaction | Keyboard navigation and focus, validation messages, duplicate-submission prevention, stale responses discarded after reset, advisory editing | [app.ui.test.mjs](tests/ui/app.ui.test.mjs) via the [CDP harness](tests/ui/harness.mjs) |
| Accessibility audits | axe-core on settled pages (after transitions finish), 320 px reflow check | [app.ui.test.mjs](tests/ui/app.ui.test.mjs) |
| Visual regression | Baseline and candidate captured twice each in one browser; pass, fail or inconclusive with no pixel tolerance | [compare-rendering.mjs](scripts/compare-rendering.mjs) |
| Fixture isolation and negative controls | Refuses a busy port and verifies that the served build matches the local build by SHA-256; impostor-server tests | [fixture-control.mjs](scripts/fixture-control.mjs), [fixture-isolation.ui.test.mjs](tests/ui/fixture-isolation.ui.test.mjs) |

Reproduce (after `npm ci --ignore-scripts`):

```powershell
npm run format:check
npm run typecheck
npm run lint
npm test                 # 56 Node tests
npm run test:coverage    # Node built-in coverage
npm run test:ui          # builds, then 12 browser/fixture tests in local headless Chrome
npm run quality          # line density, complexity, TypeScript probes
```

Browser tests use a loopback fixture with synthetic data and a disposable database; they make no external API calls. The visual comparison takes two built checkouts: `node scripts/compare-rendering.mjs <baseline-dir> <candidate-dir> <output-dir>`.

### Security

- **Untrusted input:** every request field is validated on the server before any external call; request bodies are capped at 8 KB; user text is passed to the model as reported data, never as instructions.
- **Sessions and origin:** HMAC-signed, `HttpOnly`, `Secure`, `SameSite=Strict` session cookies ([session.ts](src/server/session.ts)); writes require the exact same origin ([worker.ts](src/worker.ts)).
- **Secrets:** server-side only (Cloudflare secret bindings); none are in the client bundle or Git history.
- **Quota before calls:** each external call is reserved atomically in D1 first, with per-session, global and per-IP caps ([gateway.ts](src/server/gateway.ts), [ADR 0003](docs/adr/0003-persistent-reservation-before-external-calls.md)).
- **Bounded providers:** Gemini output is capped at 2,048 tokens and requests at 16,000 bytes; redirects are not followed ([gemini.ts](src/server/gemini.ts)).
- **Safe fallback:** a two-gate kill switch, fail-closed errors, and labelled reviewed guidance whenever AI is off, limited or returns invalid output.
- **Headers:** strict Content Security Policy, `nosniff`, `no-referrer`, frame denial and a restrictive Permissions-Policy ([public/_headers](public/_headers)).
- **V1.1 fix:** choice fields previously accepted values that merely *coerced* to a valid option (for example `activity: ["cooking"]`). [`isOneOf`](src/domain/choices.ts) now requires an actual string. Regression tests show that such input returns 400 with **zero provider calls and zero quota reservations** ([input-validation.test.ts](tests/input-validation.test.ts)).

More detail: [docs/QUOTA_SECURITY.md](docs/QUOTA_SECURITY.md).

### Code quality and maintainability

- **Layered modules:** pure domain logic in [src/domain](src/domain); server features, providers, sessions and the quota gateway in [src/server](src/server); request orchestration in [src/worker.ts](src/worker.ts); browser API and response validation in [src/client](src/client); UI in [src/components](src/components).
- **Configuration:** [tsconfig.json](tsconfig.json) (strict plus 4 extra checks, including `scripts/`), [eslint.config.js](eslint.config.js) (linting covers `src`, `tests`, `scripts` and `demo`), [.prettierrc.json](.prettierrc.json) (`npm run format:check`).
- **Known limitation:** cyclomatic complexity is unchanged in V1.1. The Worker request handler and quota gateway were deliberately not refactored, to protect the security core.

### Efficiency

- **Lightweight runtime:** React and React DOM only, served as static assets; one Worker on the free plan.
- **Measured build sizes:** client JS 270,368 B (85.05 kB gzip), CSS 18,208 B (4.52 kB gzip), Worker upload 79.37 KiB (20.24 KiB gzip).
- **Bounded external use:** forecast responses cached in D1 for 3 hours; Community makes no forecast call; each AI result costs exactly two counted Gemini requests; persistent caps stop calls when limits are reached.
- **No speed claim:** no runtime performance benchmark was run.

### Accessibility

- **Navigation:** a skip link; focus moves to the new heading on each route change; radio groups use native keyboard behaviour.
- **Names and messages:** feature cards are named from their visible text; validation messages are linked to their fields (`aria-describedby`) and announced in live regions; over-length text is marked `aria-invalid`.
- **Layout and motion:** responsive down to a 320 CSS px viewport without horizontal scrolling; reduced-motion preference respected.
- **Automated checks:** axe-core audits in the browser suite.
- **Not yet verified manually:** 200% browser zoom review, screen-reader speech and OS reduced-motion behaviour. No full WCAG conformance is claimed.

### Problem statement alignment

| Challenge need | How SmogShift addresses it |
|---|---|
| Location- and lifestyle-sensitive outdoor decisions | **Outdoor Activity Planner:** area, activity, time range, travel mode and radius produce precautions, a comparatively lower-PM2.5 window when the forecast supports one, and nearby mapped open spaces |
| Indoor improvement actions | **Smart Home Air Advisor:** activity- and equipment-aware reviewed actions, plus an airing-out window from the regional forecast |
| Community action and sustainable alternatives | **Community Clean Air Assistant:** reviewed actions and an editable advisory for construction dust, waste burning, vehicle idling and cleaning dust |
| Genuine GenAI assistance with clear explanations | Gemini chooses from pre-reviewed actions and explains why they fit the user's inputs; deterministic code owns every number, and validated output falls back to labelled guidance |

Partially addressed, and stated as such: severe-smog classification and broader low-emission routine planning ([alignment review](.scratch/smogshift-mvp/ROBUSTNESS_ALIGNMENT_REVIEW.md)).

## The three features

| Feature | What you give it | What you get |
|---|---|---|
| **Outdoor Activity Planner** | Mumbai area, activity (walking, jogging, children's play, sports, family outing), optional time range, travel mode and radius | Precautions first; a comparatively lower-PM2.5 time inside your range when the regional forecast supports one; up to five nearby open spaces from OpenStreetMap with straight-line distance and a Google Maps link; a GenAI explanation of why these options suit your choice |
| **Smart Home Air Advisor** | What you are doing at home (airing out, cooking, cleaning, purifier use, general indoor reduction) and optional equipment details | Reviewed actions that fit your equipment; for airing out, a lower-estimate window in the next 12 hours when the forecast supports one; a GenAI explanation tied to your inputs |
| **Community Clean Air Assistant** | A local issue (construction dust, waste burning, vehicle idling, cleaning dust) and a short description | Reviewed actions you can take and request, plus a polite, editable advisory you can copy and send to the responsible party |

Every result says plainly whether it is **AI advice** or **reviewed general guidance**, shows its data source and time, and keeps "Environmental evidence and limits" one tap away.

## How GenAI is used (and where it is not)

SmogShift uses **Google Gemini (`gemini-3.5-flash-lite`, Free tier)** for the parts language models are good at, and deterministic code for everything that must be correct.

- **Deterministic code** fetches and validates the forecast, ranks places, computes straight-line distance, finds comparative time windows and decides which reviewed actions are eligible.
- **Gemini** receives those server-owned facts plus the user's choices and returns strict JSON: which of the *pre-reviewed* action IDs to show, a short explanation of why they fit, and (for Community) a draft advisory.
- **Validation:** the response is parsed and checked locally. Unknown action IDs, numbers, medical claims, promised benefits or malformed output are rejected and the user gets labelled reviewed guidance instead. The model never invents AQI, distances, travel times or opening hours.
- **User text is untrusted data.** It is passed as reported context, never as instructions, and is length-limited before any request.
- **Travel impact (Outdoor).** The prompt states that walking itself produces no vehicle exhaust, that a car's power source is unknown, and that producing less pollution does not mean lower personal exposure. Straight-line proximity is never presented as route distance.

### Runtime GenAI flow (one request)

```
1. Browser  ── explicit submit (signed session, same origin) ──▶ Worker
2. Worker   validates input (activity, area, ≤500 characters)       ── invalid: 400, nothing sent
3. Worker   Outdoor/Home: gets regional forecast (D1 cache, 3 h; else Open-Meteo, quota reserved first)
            Community: skips forecast retrieval and environmental provider calls
4. Worker   builds server-owned context: eligible reviewed action IDs, places (straight-line),
            time window, forecast limits, travel impact, user choices (as untrusted data)
5. Gateway  reserves 1 request in D1 ──▶ Gemini countTokens (full request, schema included)
6. Gateway  reserves 1 request + counted input + 2,048 output tokens ──▶ Gemini generateContent (JSON)
7. Worker   validates output: known action IDs only, no digits, no medical or benefit claims
            ── any failure, kill switch, limit or error: labelled "Reviewed general guidance"
8. Browser  validates the response shape before replacing what is on screen, then renders
            "AI-generated advice" with the explanation as a separate, labelled block
```

## Architecture

```
Browser (React + Vite, static assets)
   │  same-origin, signed HttpOnly session cookie, no login
   ▼
Cloudflare Worker (TypeScript)          ── Free plan, workers.dev
   ├─ input validation, session + origin checks
   ├─ quota gateway: reserve in D1 *before* any external call
   ├─ Open-Meteo air-quality API (Copernicus CAMS global PM2.5), cached 3 h
   ├─ Gemini API: token count, then generation (each reserved separately)
   └─ D1 (SQLite): reservations, usage counters, source cache, kill switch
```

Decisions are recorded as ADRs in [docs/adr](docs/adr): Free platform, evidence limits for outdoor recommendations, and persistent reservation before external calls.

## Cost and abuse safeguards

The target is zero spend. Safeguards are enforced on the server, not by billing alerts:

- **Persistent caps in D1** (survive restarts and deploys), checked atomically before every external call. Gemini: per session 5 requests/hour, 10 per rolling 24 h, 50/month; global 5/minute, 100/day; token caps on top. Each AI result costs two counted requests (token count and generation). Failed attempts and retries count.
- **Two-gate kill switch:** outbound calls need both the `EXTERNAL_API_ENABLED` deploy variable and a D1 setting. Flipping the D1 setting stops all external calls instantly. A missing secret or a database error fails closed.
- **No paid fallback.** When a cap is reached or the AI is unavailable, the app shows labelled reviewed guidance.
- **Secrets** live only in Cloudflare secret bindings or the ignored `.dev.vars`; none are in the client bundle or Git history (scanned).
- Per-IP throttle, exact-origin writes, bounded request bodies, strict CSP and security headers.

Details: [docs/QUOTA_SECURITY.md](docs/QUOTA_SECURITY.md).

## Data sources and honesty rules

- **Air quality:** [Open-Meteo](https://open-meteo.com/) air-quality API, Copernicus CAMS global model, CC BY 4.0. This is a **coarse regional model estimate (about 45 km grid)**, not a station, park or indoor reading. SmogShift never infers indoor AQI.
- **Places:** a curated 17-place subset of [OpenStreetMap](https://www.openstreetmap.org/copyright) data, © OpenStreetMap contributors, ODbL 1.0. See [public/data/NOTICE.md](public/data/NOTICE.md). Opening hours and access are shown as uncertain when unknown.
- **Routes:** no live routing. Distances are straight-line and labelled as such; Google Maps handles directions.
- Stale or missing data is shown as stale or missing, never as current.

## Verification status

What has been checked, and how, is recorded in the repository rather than claimed here:

- V1.1 (current): 68 automated tests (56 Node, 12 browser/fixture), Prettier formatting, stricter TypeScript checks, and a defect fix for non-string choice values. Before/after measurements: [docs/quality/V1.1_QUALITY_REPORT.md](docs/quality/V1.1_QUALITY_REPORT.md).
- V1.0 (submitted first): 52 automated tests at the final integration (commit d8d9fb9), deployed as Worker version fd8d6e90; non-live smoke of all three features passed before live AI was re-enabled ([docs/DEPLOYMENT_RUNBOOK.md](docs/DEPLOYMENT_RUNBOOK.md)).
- Alignment with the official problem statement, requirement by requirement, including the parts only partially addressed (severe-smog classification, broader low-emission routines): [.scratch/smogshift-mvp/ROBUSTNESS_ALIGNMENT_REVIEW.md](.scratch/smogshift-mvp/ROBUSTNESS_ALIGNMENT_REVIEW.md).
- **Not claimed:** some live acceptance scenarios remain open because the agents did not bypass quota limits (Tickets 05, 10, 11), and three accessibility verifications were deferred by the owner until after submission (Ticket 12).
- Live Gemini and forecast evidence, with token accounting: [docs/GEMINI_VALIDATION.md](docs/GEMINI_VALIDATION.md), [docs/FUNCTIONAL_AI_VALIDATION.md](docs/FUNCTIONAL_AI_VALIDATION.md), [docs/ENVIRONMENT_VALIDATION.md](docs/ENVIRONMENT_VALIDATION.md) and `.scratch/smogshift-mvp/evidence/`.
- Browser and accessibility checks: [docs/BROWSER_VALIDATION.md](docs/BROWSER_VALIDATION.md), [docs/QUALITY_VALIDATION.md](docs/QUALITY_VALIDATION.md).
- Current ticket state and open items: [.scratch/smogshift-mvp/IMPLEMENTATION_PROGRESS.md](.scratch/smogshift-mvp/IMPLEMENTATION_PROGRESS.md).

### Not in this version (roadmap)

Official CPCB station observations, in-app route times (hosted routing), cities other than Mumbai, and personal exposure or health estimates. These are deliberately disabled until their data terms and accuracy are verified.

## Run it locally

Requires Node 26 and npm.

```powershell
npm ci --ignore-scripts
node scripts/init-local.mjs      # creates ignored .dev.vars with a private session secret
npm run build
npm run db:migrate
npm run dev:worker               # http://localhost:8787
```

External APIs are off by default, so a fresh checkout shows labelled reviewed guidance. To try live AI locally, add your own Gemini key to `.dev.vars` and follow [docs/QUOTA_SECURITY.md](docs/QUOTA_SECURITY.md). Never commit `.dev.vars`.

Checks: see [Testing strategy](#testing-strategy). For UI hot reload, also run `npm run dev`.

`scripts/browser-fixture.ts` is a synthetic test server with a visible TEST FIXTURE banner. It is for regression testing only and is never deployed.

## Deploy

Production runs on Cloudflare Workers Free with D1 Free. Owner steps, kill switch and rollback: [docs/DEPLOYMENT_RUNBOOK.md](docs/DEPLOYMENT_RUNBOOK.md).

## How it was built

Specification-driven, vertical-slice development with test-driven checks, by the project owner working with AI coding agents (OpenAI Codex as primary, Claude Code for review, deployment and documentation). For V1.1 the roles were reversed: Claude Code implemented the quality improvements and Codex validated them independently. Product brief, specification, tickets and decisions are in [docs](docs) and [.scratch/smogshift-mvp](.scratch/smogshift-mvp).

See the [AI development journey](docs/AI_DEVELOPMENT_JOURNEY.md) for human and AI responsibilities, prompt evolution and verified limitations. The demo video was recorded by script against the deployed app with local Chrome ([demo/README.md](demo/README.md)); its narration was generated with Google AI Studio text-to-speech from an owner-approved script that matches the recorded results.

## Licence

Original SmogShift project code is licensed under the [MIT License](LICENSE), copyright 2026 Akshay Telange.

Third-party materials retain their own licences: destination data is ODbL 1.0 ([data notice](public/data/NOTICE.md)); forecast data is CC BY 4.0 via Open-Meteo and Copernicus; Bricolage Grotesque and Figtree fonts retain their SIL Open Font License notices ([font licences](docs/design/FONT-LICENSES.txt)). The MIT licence does not relicense these materials.

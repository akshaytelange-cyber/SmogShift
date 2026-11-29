# SmogShift

**Small, practical air-quality decisions for Mumbai, explained by GenAI and grounded in real data.**

SmogShift is a mobile-first web app for PromptWars Virtual Challenge 6. It helps people in Mumbai decide *when and where* to be active outdoors, *what to do at home* about air, and *how to ask others* to fix a local pollution source. It needs no account and no daily schedule entry: pick an area, pick what you want to do, get an answer.

- **Live app:** https://smogshift.akshaytelange.workers.dev
- **Demo video (3:21, narrated):** https://youtu.be/-GhyKEbHlys · transcript: [docs/DEMO_TRANSCRIPT_V2.md](docs/DEMO_TRANSCRIPT_V2.md)
- **LinkedIn post:** https://www.linkedin.com/feed/update/urn:li:activity:7532726272322527232/
- **Status of each claim:** see [Verification status](#verification-status). Nothing below is described as working unless it has been checked.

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

- Automated tests (52 at the final integration, commit d8d9fb9: quota concurrency, restarts, kill switch, input, output and browser-side response validation, journeys), strict typecheck, lint and a production build guard. Run `npm test`.
- V1.1 candidate (not yet deployed): 56 Node tests plus 12 rendered browser tests (axe-core accessibility checks and fixture-isolation checks), Prettier formatting and a defect fix for non-string choice values. Before/after measurements: [docs/quality/V1.1_QUALITY_REPORT.md](docs/quality/V1.1_QUALITY_REPORT.md).
- Production: version fd8d6e90 deployed 29 November 2026 from that commit; non-live smoke of all three features passed before live AI was re-enabled ([docs/DEPLOYMENT_RUNBOOK.md](docs/DEPLOYMENT_RUNBOOK.md)).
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

Checks: `npm run format:check`, `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:coverage` and `npm run test:ui` (builds, then drives local Chrome against the synthetic fixture). `npm run quality` prints the engineering measurements. For UI hot reload, also run `npm run dev`.

`scripts/browser-fixture.ts` is a synthetic test server with a visible TEST FIXTURE banner. It is for regression testing only and is never deployed.

## Deploy

Production runs on Cloudflare Workers Free with D1 Free. Owner steps, kill switch and rollback: [docs/DEPLOYMENT_RUNBOOK.md](docs/DEPLOYMENT_RUNBOOK.md).

## How it was built

Specification-driven, vertical-slice development with test-driven checks, by the project owner working with AI coding agents (OpenAI Codex as primary, Claude Code for review, deployment and documentation). Product brief, specification, tickets and decisions are in [docs](docs) and [.scratch/smogshift-mvp](.scratch/smogshift-mvp).

See the [AI development journey](docs/AI_DEVELOPMENT_JOURNEY.md) for human and AI responsibilities, prompt evolution and verified limitations. The demo video was recorded by script against the deployed app with local Chrome ([demo/README.md](demo/README.md)); its narration was generated with Google AI Studio text-to-speech from an owner-approved script that matches the recorded results.

## Licence

Original SmogShift project code is licensed under the [MIT License](LICENSE), copyright 2026 Akshay Telange.

Third-party materials retain their own licences: destination data is ODbL 1.0 ([data notice](public/data/NOTICE.md)); forecast data is CC BY 4.0 via Open-Meteo and Copernicus; Bricolage Grotesque and Figtree fonts retain their SIL Open Font License notices ([font licences](docs/design/FONT-LICENSES.txt)). The MIT licence does not relicense these materials.

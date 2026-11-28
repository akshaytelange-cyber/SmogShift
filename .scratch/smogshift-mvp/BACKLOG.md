# SmogShift implementation backlog

Status: ready-for-agent

The owner approved all fourteen tickets, granularity, dependency order and execution sequence on 28 November 2026. Tickets are ready-for-agent. Blocking edges separately determine execution eligibility. The approved specification remains the unchanged parent.

## Complete backlog

| Ticket | Deliverable | Blocked by | Priority |
|---|---|---|---|
| [01](issues/01-foundation.md) | Run the Companion shell through Worker and D1 | None | P0 |
| [02](issues/02-quota-security.md) | Enforce persistent budgets and anonymous request security | 01 | P0 |
| [03](issues/03-gemini.md) | Validate a guarded Gemini Free structured response | 02 | P0 |
| [04](issues/04-guidance.md) | Establish reviewed action and precaution rules | None | P0 |
| [05](issues/05-community.md) | Complete Community as the first live GenAI journey | 03, 04 | P0 |
| [06](issues/06-environment.md) | Validate Mumbai observations and regional forecast contracts | 02 | P0 |
| [07](issues/07-places.md) | Validate a usable attributed Mumbai destination set | None | P0 |
| [08](issues/08-routing.md) | Validate guarded HeiGIT Matrix estimates and fallback | 02, 07 | P1 |
| [09](issues/09-home-location.md) | Connect Home location and explicit environmental loading | 01, 06 | P0 |
| [10](issues/10-home-advisor.md) | Complete contextual Smart Home Air Advisor | 03, 04, 06 | P0 |
| [11](issues/11-outdoor.md) | Complete Outdoor planning, ranked results and Maps handoff | 03, 04, 06, 07, 08, 09 | P0 |
| [12](issues/12-quality.md) | Verify all journeys and perform scoped Companion refinement | 05, 10, 11 | P0 |
| [13](issues/13-deploy.md) | Deploy Free MVP and prove production release gates | 12 | P0 |
| [14](issues/14-submission.md) | Complete competition evidence and submission package | 13 | P0 |

## Execution sequence and critical path

Start 01, the runnable Companion shell through Worker/D1. Prepare 04 reviewed guidance and 07 destination data independently. After 02 proves persistent dispatch controls, start 03 Gemini and 06 environmental validation independently. Validate 08 routes against sample destinations after controls are ready. Complete 09 shared Home/location evidence when environmental contracts are ready.

Make 05 Community the first complete live GenAI journey, then complete 10 Home Advisor and 11 Outdoor Planner. Their blocking edges express genuine shared-runtime/data prerequisites. Community-first is the execution priority, rather than an artificial dependency. Feature implementation includes UI, server behavior and tests.

The common critical path is 01 → 02 → 03 → feature completion → 12 → 13 → 14. The environmental branch 02 → 06 → 09/10/11 and the destination/routing branch 07 → 08 → 11 must converge for full release review. Guidance 04 gates each full AI feature. Actual duration depends on provider availability and account access, so this is a gating graph without speculative duration estimates.

Recommended first milestone is 01–05 with 04 prepared independently. Progress 06–09 alongside available work, then 10 and 11, then 12–14. Prepare video outline, repository hygiene and submission copy early, and capture final evidence after deployment passes.

## Human intervention

01 exposes Cloudflare authentication and Free Worker/D1 creation/binding needs immediately. A Free shell rehearsal may run during authorised implementation without live provider access. Final production verification remains in 13. Owner may need to provision existing Gemini/CPCB/HeiGIT keys securely for 03/06/08 and confirm account-only quota details.

Public GitHub creation/remote/push needs owner authorisation during 13. Prepare LinkedIn text and competition materials in 14 before requesting external publication/submission authorisation. Never paste key values in tickets, logs, chat or screenshots. Public data/guidance research can proceed independently.

## Mandatory release gates

- All three approved journeys work through normal entry points with explicit submission, Companion navigation and preserved location.
- Meaningful real Free GenAI is demonstrated separately for Community, Home and Outdoor. Templates, fixtures and fallback-only results cannot pass this gate.
- Lawful real environmental context and verified Mumbai destinations support applicable features. Forecast windows, hours and route estimates use only validated data or the approved transparent unavailable states.
- Provider units, renewal periods, terms and numerical budgets are established before enablement. Failed validation must identify a usable fallback or a concrete release blocker.
- D1 reservations are atomic across concurrent requests and survive restart. Session/global request, token and element budgets, deduplication, fail-closed errors and kill switch pass local and deployed tests. Live probes always count against persistent controls.
- Reviewed actions/precautions and validated outputs protect health/data boundaries, privacy and source-to-event attribution.
- Responsive/accessibility checks and scoped critique/audit/polish pass using Impeccable text guidance. Native engine, executable downloads, hooks and paid generation remain excluded.
- Public HTTPS deployment, secret/history scan, repository below 10 MB, accessible video, LinkedIn material and submission confirmation meet 29 November 2026, 11:59 PM IST.

## Deferrable enhancements

Animation, new design variants, additional AI integrations, decorative generated imagery, extra cities and optional Coming Soon content can wait. All three core journeys, safety, meaningful live AI, accessibility and persistent cost enforcement remain mandatory. Routing/forecast investigations can conclude with approved unavailable states without falsely claiming validated provider capability.

## Review before publication

Confirm granularity, blocking edges and desired merges/splits. Each file is a complete reviewable ticket. Foundation and validation slices are bounded verifiable prerequisites, and feature slices cross UI/server/test layers. Implementation has not started.


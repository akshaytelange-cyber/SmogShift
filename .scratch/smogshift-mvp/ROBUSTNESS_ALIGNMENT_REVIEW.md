# Final robustness and official problem-statement review — 29 November 2026

## Final approved Outdoor improvement — implemented29November

Owner approved the single travel-impact proposal below. Application commit:**cdff9ad** (includes prior approved robustness fix3fc4894 through master ancestry). This section supersedes the historical proposal's NOT IMPLEMENTED/pending-approval status; no further improvement is proposed.

Only src/server/outdoor.ts and tests/journeys.test.ts changed. prepareOutdoor now includes internal travelImpact context, not a new response field or UI component:

- Walking pollutionGeneration:"Walking itself produces no vehicle exhaust. This is not a route suitability claim."
- Driving pollutionGeneration:"Combustion-powered driving produces exhaust. The vehicle power source is unknown, so do not assume this trip has tailpipe emissions."
- Both personalExposure:"Lower pollution generation does not establish lower personal exposure or safe travel."
- Both suitability:"Mobility needs, route distance and route exposure are unknown. Straight-line proximity is not route distance."

Review basis:existing EPA engine-exhaust/source-control rationale referenced in guidance.ts sources.idling and idling-engine. The combustion qualification avoids falsely assuming electric/unknown vehicles emit tailpipe exhaust. Existing Outdoor instruction now requests relevant qualitative explanation of the SELECTED mode, distinguishes generation from exposure, prohibits switching-to-walking recommendations/inferred mobility/route exposure/safety and forbids numerical savings. Prior regional timing, uncertainty, ranking and safety instructions remain intact. Home/Community prompts, shared Gemini schema, providers, quotas, sessions, deterministic plans, UI and dependencies unchanged.

The new Worker/D1/Gemini-transport regression first failed because travelImpact was absent. It now verifies both modes reach the separately counted/generation prompt unchanged; existing activity/radius/start/end/mode, precaution text, window, destination order and Maps mode remain correct; response required fields remain feature/actionIds/explanation; no travelImpact response field; prompt context remains digit-free. All provider transports are synthetic; no live requests or persistent validation-ledger access.

Final checks:**52 passed,0 failed,0 skipped**; targeted journeys5/5. Build, explicit typecheck, ESLint, production UI guard and whitespace pass. Initial test-only TypeScript narrowing error was corrected before the final successful checks. Existing security/D1 tests pass. Configured-secret/current-bundle scan:zero matches; no server configuration/provider host in client; normal local dispatchfalse. Built browser asset hashes match the prior robustness build, consistent with no UI change. No external provider call, inference, quota reset/change, deployment, merge or Claude-worktree/recording/submission modification.

Live readiness:context propagation is tested, NOT actual new Gemini wording. Review the revised prompt's real Outdoor material-preference outputs after owner/Claude integration, under existing quotas. Existing planned Outdoor takes can supply evidence without changing recording inputs; no extra calls executed/authorised by Codex. Older-prompt recordings cannot prove this new instruction. If actual recording has begun, coordinate a consistent release/take window; never change production mid-take. Home environmental influence and pending Community qualitative/accounting evidence remain open as previously recorded. Three manual accessibility deferrals remain DEFERRED/NOT PASSED.

Final read-only coordination check:claude-deployment04f792e still lacks the prior robustness parser fix3fc4894. Integrate the approved master checkpoint including BOTH robustness and this final Outdoor patch; taking cdff9ad alone would omit the parser fix on that branch. Preserve Claude's production configuration and recording work. Codex did not integrate or deploy. This completes the final approved application improvement; stop after handover.

## Scope and checkpoints

Owner supplied the exact official statement and authorised only the malformed-successful-response fix. Starting master:c54bbc9; reviewed integrated application:3c59095. At implementation start claude-deployment was43f6165 (demo tooling added); Git comparison found no differences in application source/tests/package/public assets. Claude's deployment worktree, recording scripts, README and submission documentation were not modified. Application fix: **3fc4894**. Final essential-record checkpoint:repository HEAD. No deployment or branch merge by Codex.

Final read-only coordination check:claude-deployment advanced to1f6cf34 with recording tooling/submission notes only; source/tests/package/public/production configuration did not change from43f6165 during this task. No recording process, production endpoint or deployment worktree was accessed.

Official statement supplied by owner:

> Create a GenAI-powered assistant that helps families and communities navigate severe winter smog and urban air pollution. The application should suggest low-emission daily routines, indoor air quality hacks, and sustainable alternatives tailored to their location and lifestyle, while clearly explaining the direct impact of their choices.

## A. Approved API robustness fix

Confirmed defect:src/client/advice.ts accepted any JSON result with a string generation property. A successful response containing only that property replaced usable state; Outdoor then required precautions.actions, destinations and window. Home/Community similarly dereference input/guidance/AI content. AirPanel previously installed body.result before accessing forecast/samples; catch handling could not undo the invalid state already installed.

The new regression failed before implementation:the malformed result replaced the previous plan. It now passes. src/client/responses.ts validates UI-consumed object/array/string/numeric/timestamp/link structures for all three feature results, compact environmental context, timing results and full AirPanel forecasts. It accepts valid AI and reviewed fallback results, null sample values, stale context, no-location/unknown equipment, optional Home windows and empty Outdoor shortlists. Unknown extra metadata is not rejected. Server scientific/safety validation remains authoritative; this is not a replacement server schema or a new API contract.

requestAdvice validates before returning to callers, so existing error handlers preserve results/inputs/drafts. AirPanel parses before setEvidence or setClock. No retry, provider operation, schema/prompt/catalogue change, UI design change or dependency was added. Changed application files:src/client/advice.ts, src/client/responses.ts, src/components/AirPanel.tsx. Tests:tests/advice-client.test.ts, tests/response-validation.test.ts.

Focused tests cover missing fields, invalid nested values/types, invalid dates, malformed AI contents, unsafe link protocol, nullable forecast samples, valid synthetic AI for all features, and actual Worker fallbacks across all14 activities/scenarios. A private loopback preview also injected malformed200 responses after valid results:Outdoor/Home/Community results, submitted choices, edited advisory and prior AirPanel evidence survived with the existing error messages. The preview was explicitly labeled synthetic, used no real credentials/ledger, disabled dispatch and blocked external connections/fonts via CSP. It is stopped and its temporary ignored script removed. Synthetic checks are NOT live acceptance.

## B. Requirement-by-requirement alignment

Status describes implemented capability within the approved Mumbai prototype, not a blanket live acceptance pass. Live evidence is a separate column. No requirement is completely absent, but three are only partially addressed.

| Official requirement | Alignment | Actual implementation/source | Recorded live status and meaningful gap |
|---|---|---|---|
|1.Genuine GenAI assistance|Fully addressed in implementation|src/server/gemini.ts:36,91; src/worker.ts:70; three consumer prepare functions; src/components/Journey.tsx:15|Real local Home/Community and recorded production cleaning inference exist. Outdoor accepted live response/preference pair still missing. Not all-feature live certification.|
|2.Family-level decisions|Fully addressed within bounded scope|src/server/outdoor.ts:12; src/server/home-advisor.ts:4,12; HomeAdvisor.tsx activity/equipment/sensitivity controls|Household equipment-aware Home inference recorded. Family/children activity flows tested with controlled data; not all live variants proven.|
|3.Community decisions|Fully addressed in implementation|src/server/community.ts:2,10; src/domain/guidance.ts:40; Community.tsx editor/actions|Construction evidence accepted; production cleaning output is substantive. Waste qualitative recheck/idling remain open; production cleaning record lacks actual output-token capture.|
|4.Severe winter smog/urban pollution|Partially addressed|src/server/environment.ts:30,43,56; src/domain/forecast.ts:78; guidance.ts:90|Urban regional PM2.5 and conditional precautions exist. No seasonal/severe-smog classification, observed station AQI or verified numerical health thresholds. Comparative lower is not safe. No proposed rushed severity rules.|
|5.Low-emission daily routines|Partially addressed|guidance.ts:48,59,126,138|Recurring waste collection, avoiding idling and indoor source control address emission prevention. No explicit Outdoor low-emission-mode impact guidance or broader daily-routine planning. The statement does not require a schedule-entry system; none is proposed.|
|6.Indoor improvement actions|Fully addressed in implementation|guidance.ts:108–141; home-advisor.ts:12–24; HomeAdvisor.tsx results|Five activities, existing exhaust/purifier, source control, cleaning-product safety and necessary ventilation. Actual exhaust-aware response exists; concrete live outdoor-environment influence remains unproven. No indoor measurement claim.|
|7.Sustainable alternatives|Fully addressed in implementation|guidance.ts:40–74,138|Collection/managed composting, containment, damp cleaning and avoiding unnecessary idling have qualitative mechanisms/conditions. Live four-scenario Community acceptance remains incomplete.|
|8.Location-sensitive advice|Fully addressed within supported coverage|src/domain/localities.ts:2; outdoor.ts:23; src/worker.ts:70; environment.ts:43|Four Mumbai areas, map anchors, regional forecast/cache and nearby real OSM places. Real source validation exists. Community uses reported context rather than decorative air calls. Not park/room AQI; geographic coverage remains narrow.|
|9.Lifestyle-sensitive advice|Fully addressed within supported inputs|home-advisor.ts:4,20; outdoor.ts:13,33; community.ts:6,10|Activity/equipment/sensitivity, time/mode/radius and reported scenario/role are supplied. Unknowns stay unknown. Home equipment tailoring has live evidence; Outdoor preference-sensitive live evidence is outstanding. No mobility ability is inferred.|
|10.Clear direct-impact explanations|Partially addressed across the whole app|guidance.ts:43,49,60,71,112,127,139; Journey.tsx:11,15; consumer prompts|Community mechanisms are concrete; Home has useful reviewed reasons. Outdoor chiefly explains suitability/exposure/timing, not the emissions consequence of the chosen travel mode. Live Home environmental wording was generic. No measured AQI gain or quantified emissions saving is established.|

### Exposure reduction versus pollution generation

Outdoor is primarily exposure-aware planning:relative regional timing, activity suitability and precautionary alternatives. It does not establish safe exposure, optimise measured route exposure or reduce emissions merely by finding a park. Activity changes affect destination eligibility and model instructions; the deterministic precaution is common to all five activities, not activity-specific severity advice (outdoor.ts:26 and guidance.ts:90).

Walking/driving is respected in input/Maps handoff and model context, but no reviewed travel-impact fact or explicit lower-emission alternative instruction is supplied. Route times and destination AQI remain unavailable. Personal mobility is not known. This is an alignment gap, not a reason to recommend walking indiscriminately during smog.

Home addresses both source prevention and concentration/exposure management. Avoiding unnecessary emitting products/smoke prevents some emissions; ventilation, exhaust and filtration manage indoor pollutants but do not necessarily prevent their generation. Indoor AQI is never measured/inferred. The context contains availability and a comparative day-part window, not a verified severe-smog health classification. Household damp mopping, incense and aerosols are not individually selectable interventions; generic source-control guidance covers some underlying concerns. These examples were not mandatory new features and no expansion is recommended.

Community directly covers pollution generation/release:avoiding burning prevents that smoke source; avoiding unnecessary engine operation reduces those vehicle emissions; covering materials reduces airborne dust; damp cleaning limits resuspension. Each has a responsible party, source, qualitative reason and safety condition. The prompt supplies reviewed actions and requests a concrete polite intervention. It adequately addresses the mechanism without guaranteeing measured AQI improvement. No Community prompt/catalogue enhancement is recommended; finish the actual qualitative validation instead.

### Live evidence reviewed, not newly executed

- Local Home:evidence/home-live.json includes636 counted/reserved/actual input,111 output, zero reported thinking and747 total. Equipment reflected; review explicitly leaves concrete environmental influence/comparison unproven.
- Local Community construction accepted; waste response schema/accounting passed but advisory was warning-only and review failed. Idling file is quota fallback.
- claude-deployment@43f6165:evidence/production-enable-check.json records cleaning-dust AI explanation/advisory,382 reserved input,2048 output/thinking reservation, two requests and a kill-switch rehearsal. Text is contextual and actionable; actual output usage was not captured, so this is not complete end-to-end accounting evidence.
- Outdoor saved attempt is reviewed guidance/unavailable, not accepted live AI. No inference/retry or production query was made during this review.

### Historical proposal — subsequently approved and implemented in cdff9ad

The following records the original pre-approval proposal; the final implemented/qualified wording and verification are in the section at the top of this report. Requirement:low-emission routines/direct impact. Gap at review time:Outdoor included travel mode but did not explicitly explain its pollution-generation consequence. The proposed change was an internal reviewed, digit-free travel-impact fact and instruction for the existing explanation field, with unknown mobility/route exposure and no walking-mode switch, numerical savings or AQI guarantee. Suggested wording at review time:

“Explain the qualitative emissions implication of the selected travel mode using the supplied fact. Do not recommend a mode switch:mobility needs and route exposure are unknown. Lower emissions do not establish lower exposure or suitability during smog.”

Affected files if approved:src/server/outdoor.ts context/instruction and tests/journeys.test.ts. Existing reviewed vehicle-emission rationale is in guidance.ts:60; any new fact must remain source-backed. No schema, UI, fourth feature or architecture change. Expected benefit:the explanation distinguishes emissions caused by a choice from exposure received during it. Regression:both modes propagate the fact, unknowns remain explicit, ranks/windows/Maps unchanged, invalid claims still fall back. Live requirement:review the revised Outdoor material-preference pair for qualitative mode impact and safe wording. If integrated BEFORE planned Outdoor takes, the existing pair could supply this evidence without extra calls; if recordings already exist it requires regeneration/re-recording and consumes new quota. Code risk low, safety/live/recording risk moderate. Do not implement without approval; retain current prompts if recording has started. No additional Home/Community catalogue changes or severe-smog thresholds are recommended before submission.

## C. Lightweight accessibility assessment

No axe-core/@axe-core, Playwright/Puppeteer, jsdom or happy-dom package was found in the project's installed top-level tooling; no new package installed. Existing CUA browser DOM evaluation supported a LIMITED automated inspection of the built app, not a formal WCAG scanner or persistent E2E framework. Tested ordinary app components in a labeled local-only synthetic preview with outbound connections blocked.

Home plus Outdoor/Home/Community results each had one visible h1 and one main; zero visible unlabeled form fields, unnamed button/link/summary controls, missing ARIA references, duplicate IDs, images without alt attributes, or fieldsets lacking legends. Visible status-region counts:Home1, each feature2. Malformed response errors remain in role=status; markup presence does NOT prove spoken announcement. The Community ArrowRight driver selected cleaning-dust and a solid focus outline was computed. Contrast samples:choices15.69:1, count/status9.41:1, current hovered CTA6.78:1, safety8.78:1. These are sampled opaque text/background calculations, not exhaustive contrast certification. Code inspection/manual browser observation confirmed preserved results/draft and usable forms; no new accessibility defect was identified in checked states. DOM checks do not certify full keyboard order or assistive-technology behavior.

Manual200% visual reflow, screen-reader speech and OS reduced-motion verification remain owner-DEFERRED/NOT PASSED. None was reopened. CSP intentionally blocked external fonts; fallback fonts were used in this isolated preview. Performance/resource-network globals are unavailable in the read-only DOM sandbox, so no browser network-trace claim is made; no real provider transport or credential was available in the preview. No new accessibility implementation change.

## D. Regression and security results

- Full suite: **51 passed,0 failed,0 skipped**. Focused client/response suite9/9; includes14 valid Worker fallback journeys and valid synthetic AI across all three features. No claim of live inference from fixtures.
- Production build PASS; TypeScript PASS; ESLint PASS; existing production UI marker guard PASS; whitespace PASS.
- Existing D1 concurrency/restart/ambiguous-write, kill-switch, session/origin/IP, rolling-window and model-output security cases PASS in full suite.
- Current tracked files/new module/tests and built browser exact configured-secret scan:zero matches; server configuration names/provider host absent from client. Normal local dispatch remainsfalse. History unchanged from earlier audited records; no new historical secret-discovery claim.
- Server/provider/domain logic, prompts, response schemas, quota/session controls, production configuration, dependencies/lockfile, feature UI/CSS and Claude's recording/submission files are unchanged. New client validation has no fetch/dispatch path. Tests inject transports/use dispatch-disabled Worker responses; private preview had no real credentials/ledger and blocked external connections. No external provider requests, Gemini inference, quota reset/cap change, merge or deployment.

## E. Integration recommendation and remaining gates

Integrate the approved robustness fix BEFORE actual live recording begins, then use Claude's normal dispatch-off integrated smoke check. It is a small client-only guard with broad positive/negative contract coverage; it does not change recording inputs, AI prompts or require additional live inference. If actual recording is already underway, retain the deployed application for the take and use a coordinated release window; do not swap production mid-recording. Codex did not integrate/deploy or control Claude's browser/processes.

The approved fix is complete. The Outdoor travel-impact proposal remains separate/unimplemented pending approval. No critical new server/security blocker was discovered. Required live acceptance, final production evidence and competition artifacts remain owner's/Claude's responsibilities; no formal production certification is claimed. Severe-smog-specific data/thresholds, broader routines and exhaustive automated accessibility coverage are post-competition considerations, not a request for speculative release-day work. Stop after handover.

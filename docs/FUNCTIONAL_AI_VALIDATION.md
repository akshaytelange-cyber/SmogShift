# Functional GenAI verification — 28 November 2026

Home is connected to guarded regional forecasts and the shared counted Gemini integration. It is not limited to the static fallback form. The current evidence proves that integration and one actual Home inference; it does **not** prove every required material environmental difference or a successful live Outdoor explanation.

## Home Air Advisor

- On one explicit advice request, the Worker validates activity/optional inputs, then retrieves the selected area's forecast through `dispatchGuarded`. The same location-keyed public cache is reused while fresh. Entry, selection and disclosure do not fetch environmental or AI data.
- The available evidence is a CAMS global **regional forecast** via Open-Meteo, approximately 45 km grid, with source, sample and retrieval time. CPCB station observations remain unavailable. No observed or indoor AQI is fabricated. Native timing is unverified, so comparative ventilation windows remain disabled.
- Gemini receives selected activity, optional equipment and sensitivity, locality, validated environmental availability/sample, reviewed action IDs/conditions and explicit safety instructions. Missing equipment/sensitivity remains unknown. The prompt asks for the environmental influence to be explained without deriving health categories or a universal window command.
- The client renders the validated contextual explanation and selected reviewed actions. It labels AI-generated advice separately from reviewed general guidance, shows environmental availability outside the disclosure, and keeps sources/technical limits expandable.
- `tests/journeys.test.ts` exercises materially different synthetic normalized forecasts and equipment/activity contexts through the actual Worker/count/generation boundary. Controlled responses differ appropriately and server facts/ranks remain unchanged. This proves context propagation and result selection, **not actual Gemini reasoning quality**.
- Actual protected Home inference succeeded at **20:32 IST**, using real available regional context and reported existing outdoor-vented exhaust. It selected `cooking-exhaust` and `cooking-ventilation`; input count/reservation/actual usage were **636/636/636**, visible output **111**, thinking **0**, total **747**, with **2,048** output/thinking tokens reserved. See `.scratch/smogshift-mvp/evidence/home-live.json`.
- The live explanation reflects the existing exhaust and preserves essential ventilation. Its environmental wording is general; stronger evidence of a concrete material regional influence/comparison remains outstanding. Ticket 10 is not complete.

Implementation: `src/worker.ts`, `src/server/home-advisor.ts`, `src/server/environment.ts`, `src/server/gemini.ts`, `src/components/HomeAdvisor.tsx`.

## Outdoor Activity Planner

The saved locality, activity and optional time/mode/radius reach the Worker on explicit submission. Reviewed precautions, eligible mapped places, deterministic ordering, distances and Maps links remain server-owned. Gemini receives the qualified regional context and truthful option facts, including straight-line proximity and unavailable route estimates; its task is to explain activity/preference trade-offs and individual option fit without altering facts/ranks. Validated selected option IDs are visibly identified in the result.

Five-activity, ranking/access/hours/window, malformed-model, cache and activity-sensitive controlled tests pass. These are fixtures. The **20:32 IST live Outdoor attempt did not produce an accepted AI response**: the API returned reviewed guidance with `aiStatus=unavailable`, while regional context was available. The sanitized result does not identify whether this was an upstream or output-validation failure; no cause is invented. The next legitimately permitted harness run records provider-stage HTTP diagnostics. No retry or validation weakening occurred. See `evidence/outdoor-live.json`. Ticket 11 remains incomplete.

## Community Clean Air Assistant

Scenario, LF-normalized description and optional role reach the counted Gemini path with reviewed actions and actor roles. There is no environmental dispatch. Skipped role now stays unknown. The UI renders selected reviewed IDs, the actual AI explanation/advisory, and a locally editable draft with explicit replacement confirmation. Clipboard success uses current edited text; simulated denial selects the whole draft and places feedback beside the copy control.

Construction and waste live responses previously passed schema/accounting. Waste advisory failed qualitative review because it was warning-only. The consumer prompt was corrected to request a polite concrete action message; its revalidation and the two pending scenarios remain outstanding. Fixtures, static templates and earlier token/schema success do not complete Ticket 05.

## Continuation — model-step windows and model context (28 November, Claude Code)

Outdoor and Home airing-out now receive a server-computed comparative window (or "similar"/unavailable) from model-step evidence. Gemini sees it only as a digit-free day part, plus qualitative straight-line proximity and hours status instead of kilometre figures and raw hours text, because the output validator rejects any digit. Prompts no longer contain validator-banned phrases the model could echo. Controlled fixtures prove propagation, not live quality; live cases `outdoor-walking`, `outdoor-play-driving` and `home-airing` await legitimate quota (schedule in IMPLEMENTATION_PROGRESS.md). All three journeys label Gemini text "AI explanation for your choices".

## Why “Could not prepare advice” appeared

Two local test conditions were observed: an older fixture process had not loaded the new endpoint, and existing browser cookies were rejected by the real Worker after using different signing secrets/local previews. Cookies are scoped by hostname, not port. The rejected-session condition is now confirmed by the specific browser message; fresh signed requests to actual workerd return useful results.

`src/client/advice.ts` now distinguishes session verification, browser security, invalid choices, quota, unavailable service and interrupted connection. It never displays backend exception text. Existing choices/results are retained. Cookie verification was not relaxed and no session/counters were silently replaced. Use isolated test hostnames; never clear the live-validation session to evade limits.

## Minimum effort and current limits

Outdoor needs only an activity and request when the header area is valid. Home needs one activity and request, automatically incorporating available regional context; household choices are optional and activity-specific. Community needs one scenario and a short description; role is optional. All flows preserve state through navigation and label prior-input results. Results carry a visible preparation timestamp.

Both actual keyed validations used the existing persistent D1 ledger and the same ignored validation cookie. Nine Gemini count/generation requests are charged in that session's current daily/rolling window, including failures. Fewer than two requests remain, so a complete counting-plus-generation pair cannot run. The read-only validation preflight deferred without any provider dispatch. The gateway still enforces every actual reservation. Normal `.dev.vars` dispatch and the isolated validation D1 switch remain off. No billing, paid fallback, grounding, public deployment or publication occurred.

## 29 November Codex application verification

Application checkpoint fcd0761 fixes an Outdoor timing race: accepted start times retain the arrival validation clock across forecast retrieval, while freshness/window evaluation uses the current clock. A Worker/D1 regression reproduced the failure first. Full 44/44 tests, build/typecheck, lint and production UI guard pass. Dated IST comparative-window labels were visually verified with the explicitly labeled synthetic fixture. Actual dispatch-off Worker browser flows for all three input/results screens and current edited advisory copying passed desktop/narrow review. These checks do not certify live reasoning.

The local signing secret was privately rotated while retaining the validation session ID, expiry and every reservation. Evidence/resumption-quota-audit.json records exact local rolling-expiry timestamps and unchanged ledger, not provider reset guarantees. The protected Outdoor harness deferred without dispatch: nine requests remain in its rolling day. Normal and isolated gates remain off. No fresh Community/Home/Outdoor AI response was obtained; their qualitative/material-context gates remain open. Existing model-step comparisons ARE implemented; earlier blanket statements that timing comparisons remain disabled are superseded by the model-step continuation above.

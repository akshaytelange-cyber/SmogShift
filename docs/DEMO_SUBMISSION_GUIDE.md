# Demo video and submission guide

Owner-supplied official competition video requirements (recorded 28 November 2026). These are binding for Ticket 14 and for any coding agent that takes over. Submission deadline: **29 November 2026, 11:59 PM IST**.

## Mandatory video requirements

| # | Requirement | How SmogShift meets it |
|---|---|---|
| V1 | Duration **under 4 minutes**. | Target about 3:30. Suggested run sheet below. |
| V2 | Complete walkthrough of **all three core features**. | Outdoor Activity Planner, Smart Home Air Advisor, Community Clean Air Assistant. |
| V3 | **Visible live user inputs** and **real generated results**. | Type and select on screen; no pre-filled or edited-in results. |
| V4 | **Successful and invalid/edge-case** demonstrations. | One validation error and one degraded/fallback state (see scenarios). |
| V5 | **Clearly identifiable GenAI integration**. | Result header labels AI advice versus "reviewed general guidance"; the AI explanation is a separate block. Say this aloud. |
| V6 | **Evidence that AI responses change based on inputs**. | Two runs of one feature with one changed input; show both explanations. |
| V7 | **Readable** inputs, outputs and environmental evidence. | 1280 px or wider browser, 125% zoom if needed; open "Environmental evidence and limits" once. |
| V8 | Submit as a **public Google Drive** or **unlisted YouTube** link. | Owner uploads; owner submits. |
| V9 | **Incognito playback verification** of the link. | Open the link in a signed-out/incognito window before submitting. |
| V10 | **Sufficient application API quota reserved** for the recording. | Quota plan below. Never reset, rotate or raise caps to make room. |

Also required by the competition: working deployed application, public GitHub repository under 10 MB, accessible video (captions or transcript), LinkedIn post on architecture/thought process/AI usage. Public deployment, publication and submission each need explicit owner approval.

## Honesty rules for the recording

- No hardcoded demo responses, edited results or synthetic fixtures presented as live. The fixture server (`scripts/browser-fixture.ts`) shows a TEST FIXTURE banner and must never be recorded as the product.
- If the AI is unavailable or quota is reached, the app shows labeled reviewed guidance. That may be shown as the edge case, described as fallback, never as AI.
- Environmental numbers are coarse regional model estimates (CAMS via Open-Meteo, about 45 km), not station, park or indoor readings. Say so once.

## Demonstration scenarios (based on verified behaviour)

Verified live so far: Home cooking with outdoor-vented exhaust (AI selected exhaust actions); Community construction dust (accepted advisory). Outdoor live AI is **not yet verified**; rehearse it first when quota allows (see quota plan).

1. **Outdoor (≈70 s).** Header area: Bandra West. Choose **Walking**, open "Time and travel", radius 5 km, submit. Point out precaution first, comparatively better time (if the forecast is fresh and the range is long enough), mapped places with straight-line distance, Maps link. Then change activity to **Children's play** and update: the shortlist changes deterministically and the AI explanation changes (V6). *Edge case:* clear the activity selection on reload and press submit: "Choose a Mumbai area above and an activity first."
2. **Home (≈60 s).** Choose **Airing out**, submit: regional context and the "If you can choose when to air out" window. Then choose **Cooking**, open Household details, tick "Kitchen exhaust vented outdoors", update: actions and explanation change to exhaust use (V6). *Edge case:* the "Previous choices" label appears when inputs change before updating.
3. **Community (≈60 s).** Choose **Construction dust**, type a short description, submit. Show selected actions, then edit the advisory and copy it. *Edge case:* paste over 500 characters to show the counter and refusal before any request is sent.

## Quota plan for the recording (no cap changes)

**Owner decision (29 November 2026): record in hourly takes with the current caps. No cap change is approved.** The three takes span about two clock hours (Outdoor at T, Home at T+1 h, Community at T+2 h), so the first live take must start by about 20:30 IST on 29 November, after deployment and with time left to edit, upload and check playback before 23:59 IST.

Current application ceilings for Gemini (`src/server/gemini.ts`): per session 5 requests/hour, 10/rolling 24 h, 50/month; global 5/minute, 100/day. Each AI result uses **two** counted requests (token count + generation). Provider allowance (owner-verified): Flash Lite Free 15 RPM, 500 RPD.

- One browser session can therefore produce **at most 2 AI results per hour and 5 per rolling 24 hours**. The scenarios above use 5 AI results (Outdoor ×2, Home ×2, Community ×1) = 10 requests: exactly one session's rolling-day allowance, spread over at least 3 clock hours.
- **Recommended:** record each feature as a separate take in a single browser session, about an hour apart (Outdoor, then Home, then Community), and join the takes with a simple cut. Do not open new sessions or clear cookies to gain allowance.
- Do not rehearse with live AI in the recording session. Rehearse layout with AI dispatch off (labeled guidance).
- The live-validation session (`.wrangler/community-validation-cookie`) is separate and must not be used or reset for the video.
- A production deployment has its own D1 ledger; its global caps protect the shared provider allowance. Any temporary demo-specific ceiling change requires explicit owner approval and must be documented and reverted.
- If quota runs out mid-take, keep the labeled fallback as the edge case or wait for the window; never retry by bypassing controls.

## Run sheet (≈3:30)

0:00 problem and promise (10 s) → 0:10 home screen, area selection, three cards (15 s) → 0:25 Outdoor (70 s) → 1:35 Home (60 s) → 2:35 Community (60 s) → 3:35 architecture and safeguards in one sentence: Worker + D1, persistent quotas, grounded Gemini, no fabricated data (15 s).

## Pre-submission checklist

Owner exception29November: visual200% browser reflow, screen-reader speech and OS reduced-motion verification are **DEFERRED until after submission, NOT PASSED**. They are not pre-submission blockers. Existing accessibility implementation/tests remain intact; this does not waive any live GenAI, video, safety or publication requirement. See FINAL_ACCEPTANCE_PLAN.md and the specification's owner-approved deferral.

- [ ] Deployed app approved and reachable; AI dispatch enabled only under existing caps.
- [ ] All three takes recorded in one session within its allowance; labels visible.
- [ ] Video under 4:00, captions or transcript.
- [ ] Uploaded as public Drive or unlisted YouTube; plays in incognito.
- [ ] Repository public (owner approval), under 10 MB, no secrets.
- [ ] LinkedIn post (owner publishes).
- [ ] Owner submits before 29 November 2026, 11:59 PM IST; receipt recorded in Ticket 14.

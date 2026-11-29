# Submission package (Ticket 14)

Prepared 29 November 2026 by Claude Code on `claude-deployment`. Everything here is a **draft for the owner**. Nothing has been published, uploaded or submitted. Binding video rules: [DEMO_SUBMISSION_GUIDE.md](DEMO_SUBMISSION_GUIDE.md). Deployment: [DEPLOYMENT_RUNBOOK.md](DEPLOYMENT_RUNBOOK.md).

Deadline: **29 November 2026, 11:59 PM IST.** Aim to submit by 22:30 IST.

## 1. Links to fill in

| Item | Value | Who | Check |
|---|---|---|---|
| Deployed app | https://smogshift.akshaytelange.workers.dev (deployed 29 Nov, dispatch off) | Done; enable AI at step 8 | Opens in incognito on desktop and phone |
| Public GitHub repository | https://github.com/akshaytelange-cyber/SmogShift | Published 29 Nov | Verified: one branch, public, about 1.6 MB |
| Demo video | https://youtu.be/-GhyKEbHlys (v2, 3:21) | Uploaded by owner, unlisted YouTube | Owner verified in incognito; signed-out oEmbed check passes |
| LinkedIn post | https://www.linkedin.com/feed/update/urn:li:activity:7532726272322527232/ | Published by owner (with a technical architecture comment) | Page returns 200 signed out |

## 2. Timeline for 29 November (IST)

| By | Step | Needs |
|---|---|---|
| Morning | Owner approves cloud resources and public deploy; runbook steps 1–7 with dispatch **off** | Owner sign-in, approval |
| Morning | Smoke test with dispatch off; rehearse the video layout (labelled guidance, costs no quota) | Deployed URL |
| When Codex finishes | Owner picks the release commit; rebuild and redeploy if it changed | Codex hand-off |
| After release approval | Runbook step 8: enable dispatch (both gates) | Owner approval |
| T (latest 20:30) | Take 1: Outdoor (2 AI results) | Recording session |
| T + 1 h | Take 2: Home (2 AI results) | Same browser session |
| T + 2 h | Take 3: Community (1 AI result) | Same browser session |
| T + 2.5 h | Edit, captions, upload, incognito check | — |
| Before 22:30 | Repository public, LinkedIn post, competition form | Owner approvals |

Superseded: see "Owner decision, 29 November about 07:20 IST" at the end of this file (two takes, earlier today).

## 3. Quota requirement for the recording (verified against source)

Production has its own fresh D1 ledger, separate from the local validation ledger. From `src/server/gemini.ts` and `src/server/gateway.ts`:

- One AI result costs **2** counted Gemini requests (token count and generation). Failed attempts also count.
- Per session: 5 requests per rolling 60 minutes, 10 per rolling 24 hours, 50 per month. Global: 5 per minute, 100 per UTC day. Per IP: 10 reservations per minute. Sessions last 24 hours.
- So one browser session yields **at most 2 AI results per hour and 5 per 24 hours**. The video needs exactly 5 (Outdoor ×2, Home ×2, Community ×1) = 10 requests, over at least 2 clock hours plus a margin (start each take at least 61 minutes after the previous take's first AI request).
- With dispatch off, the gateway returns before reserving, so rehearsals and the dispatch-off smoke test cost nothing.
- Do **not** run any live AI in the recording browser session before take 1 (the smoke test after step 8 must use a different browser profile, and costs that profile's allowance plus global allowance only). Do not clear cookies or open new sessions to gain allowance. No cap change is approved.
- Provider allowance (Gemini Flash Lite Free: 15 RPM, 500 RPD) is per Google Cloud project, so it is shared with Codex's validation even if a different key from the same project is used. The app's global 100/day cap keeps production well inside it.
- If a take hits a limit, keep the labelled fallback as the edge case and say so; do not retry by bypassing controls.

## 4. Video narration (also the transcript)

Target 3:30, hard limit under 4:00. Speak this, then correct the transcript to match what was actually said. Upload it as YouTube captions (or a `.srt`), or paste it into the Drive description, for accessibility.

**0:00 Problem (10 s).** "Mumbai's air changes through the day, but most apps only give you a number. SmogShift turns that into a decision: when to go out, what to do at home, and how to ask others to fix a pollution source."

**0:10 Home screen (15 s).** "No sign-up. I pick an area once, Bandra West, and choose one of three features."

**0:25 Outdoor (70 s).** "I'm planning a walk within five kilometres." *(select Walking, open Time and travel, set radius, submit)* "Precautions come first. This forecast is a regional model estimate from Copernicus via Open-Meteo, about a 45-kilometre grid, not a station reading, and the app says so." *(open Environmental evidence and limits once)* "These places come from OpenStreetMap with straight-line distances, never invented travel times. This block is labelled AI explanation: Gemini explains why these options suit my choice." *(change to Children's play, update)* "Change one input, and the shortlist and the AI explanation both change." *(edge case)* "Without an activity, the app asks for one before sending anything."

**1:35 Home (60 s).** "Now at home. Airing out." *(submit)* "It shows regional context and, when the forecast supports it, a lower-estimate window in the next twelve hours." *(choose Cooking, tick Kitchen exhaust vented outdoors, update)* "With an outdoor-vented exhaust, the actions and explanation switch to using it. Note the Previous choices label when inputs change before updating."

**2:35 Community (60 s).** "Finally, a construction-dust problem near home." *(choose Construction dust, type a short description, submit)* "Gemini picks from reviewed actions and drafts a polite advisory, which I can edit and copy." *(edit, copy; paste over 500 characters)* "Long text is refused before any request is sent."

**3:35 Architecture (15 s).** "Under the hood: a Cloudflare Worker and D1 on free plans. Every AI call is reserved against persistent quotas before it is sent, with a kill switch. Code does the data and the maths; Gemini explains. If AI is unavailable, the app says so and shows reviewed guidance."

If any result shows "Reviewed general guidance" instead of AI, say: "This is the labelled fallback; the AI was unavailable or the quota was reached." Never describe it as AI.

## 5. LinkedIn post (draft for the owner to edit and publish)

> I built **SmogShift** for #PromptWars Virtual Challenge 6: a mobile-first app that turns Mumbai's air-quality forecast into everyday decisions.
>
> **What it does.** Three features: an Outdoor Activity Planner (when and where to walk, play or exercise), a Smart Home Air Advisor (what to do while airing out, cooking or cleaning) and a Community Clean Air Assistant (drafts a polite, editable advisory for a local pollution source). No sign-up, no schedule entry.
>
> **Architecture.** React and Vite front end; one Cloudflare Worker with D1 (SQLite) on free plans. The Worker validates input, fetches the Copernicus CAMS regional forecast via Open-Meteo, ranks OpenStreetMap places, and calls Gemini only after reserving quota in D1.
>
> **How AI is used.** Deterministic code owns every number: forecasts, distances, time windows and eligible actions. Gemini 3.5 Flash Lite receives those facts and the user's choices, picks from pre-reviewed actions and explains why they fit. Its JSON is validated; anything off-script falls back to clearly labelled reviewed guidance.
>
> **Thought process.** I designed for honesty and zero cost: a 45 km model estimate is labelled as one, not a station reading; no invented travel times or indoor AQI; persistent per-user and global caps, a kill switch and no paid fallback.
>
> **Building with AI agents.** I worked spec-first in vertical slices with OpenAI Codex as the main coding agent and Claude Code for review, deployment, documentation and a scripted demo recording. The agents worked under written guardrails: no spend, no fabricated data, explicit approval before deploying or using live AI, and never bypassing their own quota limits, even when that left some live tests unfinished.
>
> **What I'd do next.** Official station observations and in-app routing, once their data terms and accuracy are verified, and more cities beyond Mumbai.
>
> App: https://smogshift.akshaytelange.workers.dev · Code: https://github.com/akshaytelange-cyber/SmogShift · Demo: https://youtu.be/-GhyKEbHlys · How it was built: docs/AI_DEVELOPMENT_JOURNEY.md
>
> #GenAI #Gemini #CloudflareWorkers #AirQuality #Mumbai

Check before posting: every claim matches the deployed build; replace `<link>`s; add a screenshot or the video.

## 6. Repository publication checklist (owner approval required)

- [ ] Verify the owner-approved MIT `LICENSE` for original code (copyright 2026 Akshay Telange) is included in the publication commit. Preserve third-party data attribution and font notices.
- [ ] Publish only the final integrated local `claude-deployment` tip as remote `main`. Preserve both local branches and their history. Do not publish local `master`, other branches, tags or internal Codex refs.
- [ ] Re-run the secret scan on the exact commit to be pushed (runbook "Preflight" section lists the patterns), and Codex's exact-match audit against the real `.dev.vars` if any secret was rotated.
- [ ] Verify the exact final publication is strictly below 10,000,000 bytes, including relevant Git history; remeasure after final documentation changes. See the publication handoff for the prior snapshot audit and final checks.
- [ ] Only after separate publication approval, create an empty public repository and push the explicit refspec `refs/heads/claude-deployment:refs/heads/main`; set GitHub default branch to `main`. Never use `--all`, `--mirror`, `--tags`, automatic source pushes or force pushes.
- [ ] Verify repository visibility is PUBLIC and the default branch is `main`; `git ls-remote --heads <publication-remote>` must return exactly one branch, `refs/heads/main`, at the approved commit. Open signed out: README renders, links work, no `.dev.vars` or `.wrangler`.

## 7. Evidence index (for reviewers and the hand-off)

| Claim | Evidence |
|---|---|
| Persistent quotas, kill switch, fail closed | `tests/` (52 tests at merge d8d9fb9), [QUOTA_SECURITY.md](QUOTA_SECURITY.md), ADR 0003 |
| Gemini token accounting and structured output | [GEMINI_VALIDATION.md](GEMINI_VALIDATION.md), `.scratch/smogshift-mvp/evidence/gemini-validation.json` |
| Live AI results per feature | `.scratch/smogshift-mvp/evidence/home-live.json`, `community-*.json`, `outdoor-live.json` (see each file's review status) |
| Real regional forecast | [ENVIRONMENT_VALIDATION.md](ENVIRONMENT_VALIDATION.md), `evidence/forecast-validation.json` |
| Real places data and licence | [DESTINATION_VALIDATION.md](DESTINATION_VALIDATION.md), `public/data/` |
| Browser, mobile and accessibility checks | [BROWSER_VALIDATION.md](BROWSER_VALIDATION.md), [QUALITY_VALIDATION.md](QUALITY_VALIDATION.md) |
| No secrets in source or history | `evidence/privacy-audit.json`, runbook preflight section |
| Deployment and operations | [DEPLOYMENT_RUNBOOK.md](DEPLOYMENT_RUNBOOK.md) (deployment record, smoke results, kill switch, rollback) |
| Production live AI and kill switch | `.scratch/smogshift-mvp/evidence/production-enable-check.json` |
| Official problem alignment and API robustness | [ROBUSTNESS_ALIGNMENT_REVIEW.md](../.scratch/smogshift-mvp/ROBUSTNESS_ALIGNMENT_REVIEW.md) |
| How AI agents built it | [AI_DEVELOPMENT_JOURNEY.md](AI_DEVELOPMENT_JOURNEY.md) |
| Demo recording method | [demo/README.md](../demo/README.md) |
| Demo video transcript | [DEMO_TRANSCRIPT_V2.md](DEMO_TRANSCRIPT_V2.md) (approved v2); v1: [DEMO_TRANSCRIPT.md](DEMO_TRANSCRIPT.md) |
| Live recording outcomes | "Live recording record" section below |

## 8. Final pre-submit checks (status 29 November, 08:30 IST)

- [x] App deployed on Workers Free with D1 Free; `/api/health` ready; live AI enabled under existing caps; kill switch rehearsed.
- [x] README, AI development journey, runbook, LinkedIn draft and evidence index prepared.
- [x] Recording tooling, frozen video design and both take scripts rehearsed locally (no production requests).
- [x] Codex final checkpoint d4c8afb merged (d8d9fb9); 52 tests pass; deployed as fd8d6e90 with non-live smoke; live AI restored. Owner approval of this final version pending.
- [x] Merge, redeploy, kill-switch-off smoke with both take scripts, health check.
- [x] Live recording (take 1, take 2, one recovery attempt), renders and review completed; v2 approved.
- [ ] Phone check of the deployed app (incognito).
- [x] Video uploaded unlisted to YouTube (https://youtu.be/-GhyKEbHlys) with transcript; owner verified playback in incognito.
- [ ] Owner-approved MIT licence included; repository PUBLIC (owner approval), strictly below 10 MB, exactly one remote branch (`main`); README links filled in.
- [x] LinkedIn post published by the owner (https://www.linkedin.com/feed/update/urn:li:activity:7532726272322527232/).
- [ ] Competition form submitted before 23:59 IST; confirmation recorded in Ticket 14 (no secrets).
- [ ] Afterwards: `npx wrangler logout`; decide whether to keep live AI on or use the kill switch.

Latest safe times, if Codex finishes late: start take 1 by about 19:00 IST, so take 2 can start by about 20:05 and rendering and review finish by about 21:00, leaving time to upload, publish and submit. The session allows only 5 requests (2 AI results) per hour, so all four AI results cannot be recorded in one take. If take 1 starts too late for take 2, the owner decides on a fallback, for example the live Outdoor pair plus Home and Community shown with their labelled reviewed guidance.

## Official submission form (owner-verified, 29 November)

All seven fields are mandatory. The LinkedIn post and fields 5 and 6 are prepared by the owner; the agent does not redraft them.

| # | Field | Value or source | Status |
|---|---|---|---|
| 1 | Challenge | Challenge 6: Urban Air Quality Assistant | Ready |
| 2 | Public GitHub repository link | https://github.com/akshaytelange-cyber/SmogShift (one branch `main`, public, about 1.6 MB clone) | Published and verified signed out |
| 3 | Project deployed link | https://smogshift.akshaytelange.workers.dev (version fd8d6e90) | Ready |
| 4 | Project demo video | https://youtu.be/-GhyKEbHlys (final-v2.mp4, 3:21.2) with DEMO_TRANSCRIPT_V2.md | Uploaded unlisted; owner verified in incognito |
| 5 | Changes/updates in the deployed version (max 1,024 characters) | Owner-prepared | Owner: check length and that claims match the deployed build |
| 6 | GenAI services used and where (max 1,024 characters) | Owner-prepared | Owner: check length and claims (Gemini 3.5 Flash Lite at runtime; AI coding agents during development) |
| 7 | LinkedIn post URL | https://www.linkedin.com/feed/update/urn:li:activity:7532726272322527232/ | Published |

Attempts: maximum three, 0 used (owner-confirmed). Only the final submission counts; never submit as a test. Before submitting: repository public with exactly one branch, size check passed, deployed link and video open signed out, LinkedIn post visible.

## Owner decision, 29 November about 07:20 IST: record earlier today (supersedes the evening schedule)

Production, not the local validation ledger, supplies the recording, finishing well before Codex resumes local live validation at 19:31 IST so the two never run live AI at the same time. Content follows docs/FINAL_ACCEPTANCE_PLAN.md: **four AI results = 8 Gemini requests**, leaving one recovery pair inside the session's 10 per rolling 24 h. Times are relative to T, the first AI submission in take 1 (suggested T about 10:00 IST, after step 8 and its checks).

| When | Take | AI submissions in the one recording browser session | Session requests (rolling hour / rolling day) |
|---|---|---|---|
| Before T | Rehearsal, dispatch off or a different browser | Layout, zoom 125%, edge cases (missing activity, 501 characters, Previous choices label). No AI in the recording session. | 0 / 0 |
| T | Take 1: Outdoor | Bandra West, Walking, valid range, 5 km → submit. Wait over 60 s. Change to Children's play → update (V6). | 4 / 4 |
| T + 65 min | Take 2: Home and Community | Home: Airing out → submit (show window and AI block; change an input without submitting to show Previous choices). Wait over 60 s. Community: Construction dust + short description → submit; edit and copy advisory; paste 501+ characters to show refusal. | 4 / 8 |
| From T + 130 min, only if needed | Recovery | One replacement result for a take that failed or fell back. | ≤ 2 / 10 |
| T + 2.5 h onward | Edit, captions, upload, incognito check | No app calls. | — |

Why 65 minutes: the session allows 5 requests per rolling 60 minutes and each result costs 2, so a third pair cannot start until take 1's first requests are more than an hour old. Schedule from the actual submission time, not clock hours. Do not clear cookies or switch browsers between takes. If a result shows "Reviewed general guidance", keep it as the labelled edge case or use the recovery slot; never bypass a limit. The Home cooking comparison from the original run sheet is optional footage that does not fit with a recovery slot.

Narration: use section 4 of SUBMISSION_PACKAGE.md, dropping the Home cooking update and saying the Previous choices line over the unsubmitted change.

Before take 1 (owner-approved step 8 only): enable both gates; `/api/health` → `enabled`; one live check and a kill-switch rehearsal from a **different** browser (the agent's in-app browser), which spends 2 global requests and none of the recording session's allowance.

## Automated recording (owner accepted the proof of concept, 29 November)

Tooling: `demo/` (local Chrome and Node only; see demo/README.md). Layout 80:20: the app at its desktop width (1088 CSS px, the tablet layout starts below 1041) scaled uniformly into 1536×1080, and a contextual navy panel (#1B2140, peach accents, Bricolage Grotesque/Figtree) in the right 384 px. 85:15 would leave a 288 px panel (about 18 characters a line at readable size) or force the tablet layout, so 80:20 is used for readability. Nothing is overlaid on the app except the cursor and a small click ring.

Scripts: `demo/scenarios/take1-outdoor.mjs` (intro, empty-activity refusal, Walking at 5 km, evidence and limits, Children's play update) and `take2-home-community.mjs` (Home airing out, Previous choices label, 501-character refusal, construction dust advisory edit and copy, closing panel). Panel copy is chosen from what the page actually shows (AI, labelled fallback, limit or error). Both were rehearsed end to end on 29 November against a local Worker with dispatch off (fresh local secret, no provider key): no errors; both edge cases sent no request.

Live run (owner approval required for each take; same profile for both):

```powershell
node demo/record.mjs take1-outdoor take1 --profile=recording --allow-ai
node demo/record.mjs take2-home-community take2 --profile=recording --allow-ai
node demo/render.mjs final
```

Take 2 starts at least 65 minutes after take 1's first submission. Output: `demo/output/final.mp4` (1920×1080 H.264, expected about 2.5 minutes). Quota at preparation: production reservations are the 2 requests of the 07:21 IST live check in the agent's in-app browser session; the `recording` profile has made no request, so it has its full 5 per hour and 10 per rolling 24 hours (takes use 4 + 4, leaving one recovery pair), and the global ledger has 98 of 100 left for the UTC day.

## Final recording plan and verified quotas (29 November, after merge d8d9fb9 and deploy fd8d6e90)

Source: `src/server/gemini.ts` (`requestCaps`, `tokenCaps`), `src/server/gateway.ts` (windows, scopes, IP throttle), `src/server/environment.ts` (forecast budget). Counters live in production D1 and are checked atomically before each call.

| Limit | Application-wide (`gemini:global`) | Per browser session (`gemini:<session>`) |
|---|---|---|
| Gemini requests per rolling minute | 5 | 5 |
| Gemini requests per rolling 60 minutes | none | **5** |
| Gemini requests per UTC day (resets 05:30 IST) | 100 | 10 |
| Gemini requests per rolling 24 hours | 100 | **10** |
| Gemini requests per month | 1,000 | 50 |
| Input tokens per rolling 24 h / UTC day | 250,000 | 25,000 |
| Output+thinking tokens reserved per rolling 24 h / UTC day | 250,000 | 25,000 (each generation reserves 2,048) |
| Forecast (Open-Meteo) requests | 2/min, 30/day, 300/month | 2/min, 5/day, 20/month |
| Any provider reservation per IP | 10 per minute | — |

- One AI result = 2 Gemini requests: token count, then generation; each is reserved separately and stays charged if it fails.
- The earlier "10 per rolling day" figure is the **per-session** limit; the application-wide limit is 100. Both apply at once.
- Production ledger now: 2 requests, both from the 07:21 IST live check in the agent's in-app browser session. They count only against the global limits (98 left) and do not touch the recording session. The smoke runs used the kill switch and made no reservation.
- Recording session (`--profile=recording`, not yet created): 10 requests per 24 h. Take 1 uses 4, take 2 uses 4, leaving **one recovery pair**. Output-token reservation: 5 × 2,048 = 10,240 of 25,000.
- Forecast: Outdoor and Home share the Bandra West cache entry (3 h), normally 1 Open-Meteo request.
- Upstream Gemini Free allowance (owner-verified: 15 requests/minute, 500/day per Google project; provider day resets at Pacific midnight, 13:30 IST) is shared with Codex's local validation, which uses its own local ledger. The demo needs at most 10.

Earliest sequence: take 1 as soon as the owner approves. Take 2 may start once take 1's **second** AI submission is more than 60 minutes old (take 2 submits twice within about 45 seconds, and the session's rolling hour allows 5 requests). The recorder logs that time (`marks` in `demo/output/take1/timeline.json`); start take 2 at that time + 61 minutes. A recovery pair, if needed, follows the same rule after take 2's second submission. Do not create other sessions to gain allowance.

Flags for the owner before publication: verify the approved MIT licence and preserved third-party notices; check the competition's rules on permitted AI tools and disclosure (the journey document names Codex, Claude Code and Gemini); repository publication, video upload, LinkedIn post and portal submission each need explicit approval.

## Submission attempt control (owner-confirmed official rules)

Maximum three submission attempts. Only the final submission score counts, not the best attempt. Record the number already used before submitting; do not use a submission as a rehearsal. Before each approved attempt, verify the public repository is strictly below 10 MB, has exactly one branch (`main`) at the approved integrated commit, and all final links work signed out. No publication or submission is authorised by this checklist.

## Live recording record (production version fd8d6e90, one recording session)

All results below were recorded by script in one browser profile (`recording`) against the deployed app; no response was edited. Gemini requests are counted in production D1.

| Time (IST) | Take | Input | Result | Session requests after |
|---|---|---|---|---|
| 09:01 | 1 | Outdoor, no activity, submit | Refused in the browser; no request | 0 |
| 09:01 | 1 | Outdoor, Bandra West, Walking, 5 km | **Labelled fallback** ("Reviewed general guidance"): Gemini count and generation were sent and charged, but no AI result was shown (output rejected by validation or a provider error; model output is not logged, so the cause is not inferred) | 2 |
| 09:01 | 1 | Same, activity changed to Children's play | **AI-generated advice**: names Rajwanti Modi Children's Park, states walking produces no vehicle exhaust without implying lower exposure, notes a comparatively better regional evening window | 4 |
| 10:04 | 2 | Home, Airing out | **AI-generated advice** with a real lower-estimate airing window; explanation links necessary ventilation, regional context and source control | 6 |
| 10:05 | 2 | Community, 501-character report | Refused in the browser; no request | 6 |
| 10:05 | 2 | Community, Construction dust, short description | **AI-generated advice** with an input-specific advisory and contractor containment action | 8 |
| 11:10 | recovery | Outdoor, Walking, 5 km (single owner-approved attempt; two earlier launch failures happened before any page loaded and sent nothing) | **Labelled fallback** again: count and generation sent and charged; not used in the video | 10 (session allowance exhausted; no further attempts) |

**Owner-approved competition video (29 November): `demo/output/final-v2.mp4`** (not committed), 3:21.2, 1920×1080, H.264 + AAC narration; product-story edit of the same genuine footage per [VIDEO_STORYBOARD_V2.md](VIDEO_STORYBOARD_V2.md); transcript [DEMO_TRANSCRIPT_V2.md](DEMO_TRANSCRIPT_V2.md). Official requirement V6 (AI responses change with inputs) is **partly demonstrated**: the Walking-to-Children's-play change alters the shortlist and yields an input-specific Gemini explanation, and the Community advisory reflects the typed report, but no two Gemini explanations for the same feature are compared because Walking returned labelled fallback. Backup v1: `demo/output/final-vo.mp4` (not committed), 2:15.2, 1920×1080 H.264 with AAC narration, 22.8 MB, verified playable in Chrome; narration generated by the owner in Google AI Studio text-to-speech from demo/VOICEOVER_SCRIPT.md, split into 11 clips at measured pauses and placed on the timeline (decoded onsets within 0.06 s of plan). The silent version `demo/output/final.mp4` (2:13.7) is kept. Sequence: title, take 1 (input check, Walking labelled fallback, Children's play AI), take 2 (Home AI, Previous choices label, 501-character refusal, Community AI), held advisory frame, closing card. Transcript of all on-screen text: [DEMO_TRANSCRIPT.md](DEMO_TRANSCRIPT.md). Within Outdoor, only Children's play produced an AI explanation; the input-dependence shown is fallback-to-AI plus the changed shortlist, and AI results that differ by feature input across Home and Community.

Finding for follow-up (not changed before submission): Walking fell back twice in production (09:01, 11:10) while Children's play with the same walking mode succeeded, suggesting a systematic output-validation rejection specific to the Walking context rather than chance. Model output is not logged, so this needs a local investigation with fixtures after submission.

Video edit: take 2 ends on the genuine unedited advisory frame (held 5.5 s, caption "A draft you control"). The scripted edit-and-copy step inserted the sign-off mid-text (End key moved to the end of the visual line, an agent script fault, not an app defect) and is omitted; it was not re-recorded because results are held only in browser memory and repeating it would need another AI request.

# Submission package (Ticket 14)

Prepared 29 November 2026 by Claude Code on `claude-deployment`. Everything here is a **draft for the owner**. Nothing has been published, uploaded or submitted. Binding video rules: [DEMO_SUBMISSION_GUIDE.md](DEMO_SUBMISSION_GUIDE.md). Deployment: [DEPLOYMENT_RUNBOOK.md](DEPLOYMENT_RUNBOOK.md).

Deadline: **29 November 2026, 11:59 PM IST.** Aim to submit by 22:30 IST.

## 1. Links to fill in

| Item | Value | Who | Check |
|---|---|---|---|
| Deployed app | https://smogshift.akshaytelange.workers.dev (deployed 29 Nov, dispatch off) | Done; enable AI at step 8 | Opens in incognito on desktop and phone |
| Public GitHub repository | `https://github.com/<owner>/smogshift` | Owner creates and pushes | Opens signed out; README renders; under 10 MB |
| Demo video | unlisted YouTube or public Google Drive link | Owner uploads | Plays in incognito (V9); captions on |
| LinkedIn post | post URL | Owner publishes | Visible signed out or to the reviewers |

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

Start the takes as early as the release allows; 20:30 is the last safe start, not the goal.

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
> **Building with AI agents.** I worked spec-first in vertical slices with OpenAI Codex as the main coding agent and Claude Code for review, deployment and documentation, with tests guarding quotas, security and AI output.
>
> App: <link> · Code: <link> · Demo: <link>

Check before posting: every claim matches the deployed build; replace `<link>`s; add a screenshot or the video.

## 6. Repository publication checklist (owner approval required)

- [ ] Choose a licence (for example MIT for the code). Data notices for ODbL and CC BY 4.0 stay as they are. The agent will add the `LICENSE` file once the owner names one.
- [ ] Decide which branch becomes `main` on GitHub (Codex's `master` plus this branch's deployment and documentation commits). Merging is the owner's step.
- [ ] Re-run the secret scan on the exact commit to be pushed (runbook "Preflight" section lists the patterns), and Codex's exact-match audit against the real `.dev.vars` if any secret was rotated.
- [ ] Size: tracked files about 0.84 MB; reachable Git objects about 2.1 MB loose (under 10 MB).
- [ ] Create the repository and push (for example `gh repo create smogshift --public --source . --push`, from the release branch). This publishes; it needs explicit approval.
- [ ] Open the repository signed out: README renders, links work, no `.dev.vars` or `.wrangler`.

## 7. Evidence index (for reviewers and the hand-off)

| Claim | Evidence |
|---|---|
| Persistent quotas, kill switch, fail closed | `tests/` (43 tests), [QUOTA_SECURITY.md](QUOTA_SECURITY.md), ADR 0003 |
| Gemini token accounting and structured output | [GEMINI_VALIDATION.md](GEMINI_VALIDATION.md), `.scratch/smogshift-mvp/evidence/gemini-validation.json` |
| Live AI results per feature | `.scratch/smogshift-mvp/evidence/home-live.json`, `community-*.json`, `outdoor-live.json` (see each file's review status) |
| Real regional forecast | [ENVIRONMENT_VALIDATION.md](ENVIRONMENT_VALIDATION.md), `evidence/forecast-validation.json` |
| Real places data and licence | [DESTINATION_VALIDATION.md](DESTINATION_VALIDATION.md), `public/data/` |
| Browser, mobile and accessibility checks | [BROWSER_VALIDATION.md](BROWSER_VALIDATION.md), [QUALITY_VALIDATION.md](QUALITY_VALIDATION.md) |
| No secrets in source or history | `evidence/privacy-audit.json`, runbook preflight section |
| Deployment and operations | [DEPLOYMENT_RUNBOOK.md](DEPLOYMENT_RUNBOOK.md) (production smoke results to be added after deploy) |

## 8. Final pre-submit checks

- [ ] App URL works in incognito on desktop and phone; `/api/health` shows `database: ready`.
- [ ] Video under 4:00, all three features, at least one AI change shown, edge cases shown, captions or transcript.
- [ ] Video link plays in incognito.
- [ ] Repository public and under 10 MB; README links filled in.
- [ ] LinkedIn post live.
- [ ] Competition form submitted; confirmation recorded in Ticket 14 (no secrets).
- [ ] After the competition: consider running the kill switch (runbook step 9) to stop external calls.

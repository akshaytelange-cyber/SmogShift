# How SmogShift was built with AI

SmogShift was built in about a day and a half (28–29 November 2026) by one owner working with two AI coding agents. This page records who did what, how the work was controlled, and what the agents got wrong and corrected. Every claim links to evidence in this repository.

## Roles

| Who | Responsibility |
|---|---|
| **Project owner** | Product goal, every scope and architecture decision, credentials, cloud sign-in, all approvals (spend, deployment, publication, live AI use, recording). |
| **OpenAI Codex** (primary agent, 32 commits) | Specification and backlog, implementation of all features, tests, live provider validation, accessibility checks. |
| **Claude Code** (secondary agent, 20+ commits) | Review and fixes, production deployment configuration and execution, release integration, documentation, demo recording tooling. |
| **Google Gemini** (inside the product) | Explains reviewed actions for each user's inputs and drafts the community advisory. See "AI inside the product". |

The agents worked in separate Git worktrees (`master` for Codex, `claude-deployment` for Claude Code). Neither merged branches without the owner's instruction.

## Method

1. **Interview before code.** A structured "grill" interview produced 18 recommendations; the owner accepted all of them and chose Mumbai as the launch city ([MVP_DECISIONS.md](MVP_DECISIONS.md)).
2. **Specification and vertical-slice tickets.** One specification and 14 tickets, each a thin end-to-end slice with acceptance criteria ([.scratch/smogshift-mvp](../.scratch/smogshift-mvp)).
3. **Decisions recorded as ADRs.** Free platform; evidence limits for outdoor recommendations; reserve quota before every external call ([adr](adr)).
4. **Tests first where practical.** 52 automated tests at the final integration, including concurrency, restarts and kill-switch timing against a real local D1 database. Regressions were written to fail before each fix.
5. **Handover documents.** A progress log and handover note let either agent resume after the other stopped ([IMPLEMENTATION_PROGRESS.md](../.scratch/smogshift-mvp/IMPLEMENTATION_PROGRESS.md)).

## Guardrails the agents worked under

Written in [AGENTS.md](../AGENTS.md) and enforced through approvals:

- Zero spend: no billing, no paid fallback; free-tier limits verified from official documentation before use.
- Persistent server-side quotas; never reset counters, rotate sessions or raise caps to get more AI calls, including during testing.
- Never fabricate AQI, forecasts, distances, travel times or opening hours; label model estimates and fallbacks.
- Secrets never in chat, code or logs; production secrets generated locally and piped straight into Cloudflare.
- Explicit owner approval before creating cloud resources, deploying, enabling live AI, publishing or recording.

## AI inside the product

Deterministic code owns every fact: forecast retrieval and freshness, place ranking, straight-line distances, comparative time windows and the list of eligible reviewed actions. Gemini (`gemini-3.5-flash-lite`, Free tier) receives those facts plus the user's choices and returns strict JSON: which pre-reviewed action IDs apply, a short explanation and, for Community, a draft advisory. Output that names unknown actions, contains numbers or medical claims, or fails the schema is rejected, and the user sees labelled reviewed guidance instead. Each AI result costs two counted requests (token count, then generation), both reserved in D1 before they are sent ([GEMINI_VALIDATION.md](GEMINI_VALIDATION.md), [QUOTA_SECURITY.md](QUOTA_SECURITY.md)).

## What the agents found and corrected

- **Runtime incompatibility:** the Workers runtime rejected `redirect: 'error'` on fetch; replaced with manual redirect handling that still refuses redirects (progress log).
- **Token accounting ambiguity:** the output schema was moved into the counted prompt so the token count covers the full request before any generation is reserved (Ticket 03).
- **Clock bugs:** time windows were evaluated with a clock read after the forecast fetch, making "start now" look past; and an accepted start time could expire during the forecast lookup. Both fixed with failing regressions first (commits d758e75, fcd0761).
- **Model context vs validator conflict:** the Outdoor context contained digits that the output validator forbids, a plausible cause of an early unavailable result; the context was made digit-free.
- **Quality, not just schema:** a live waste-burning advisory passed schema checks but was only a warning, so it was marked failed and the prompt was tightened to require a polite, concrete request.
- **Malformed successful responses:** the browser accepted any JSON with a `generation` field, so a broken success could replace a good result. A shared response validator now checks every field the screen uses before replacing anything (commit 3fc4894).
- **Travel impact without overclaiming:** after an alignment review against the official problem statement, Outdoor context gained qualitative travel-impact facts (walking produces no vehicle exhaust; a car's power source is unknown; less pollution generated is not lower exposure), tested to reach the counted prompt unchanged (commit cdff9ad). Review: [ROBUSTNESS_ALIGNMENT_REVIEW.md](../.scratch/smogshift-mvp/ROBUSTNESS_ALIGNMENT_REVIEW.md).
- **Deployment checks:** Wrangler's default sign-in requests broad scopes, recorded with a recommendation to sign out after deployment; database creation was done without Wrangler's automatic config edit, which would have written to the local section.

## Honest status at submission

- Working in production (version fd8d6e90, from merge d8d9fb9): all three features, persistent quotas, two-gate kill switch, labelled fallbacks, live Gemini results. Each release was deployed with the kill switch off, smoke-tested with the real demo scripts, then re-enabled.
- The alignment review rates two official requirements as only partially addressed: severe-smog classification and broader low-emission daily routines.
- Live acceptance is partial for some scenarios because the agents would not bypass their own quota limits to finish sooner (see tickets 05, 10, 11).
- Three accessibility verifications were deferred by the owner until after submission and are not claimed as passed (Ticket 12).
- Station observations and in-app routing are disabled until their terms and accuracy are verified.

## Demo video

Published: https://youtu.be/-GhyKEbHlys (v2, 3:21, narrated). Code: https://github.com/akshaytelange-cyber/SmogShift. App: https://smogshift.akshaytelange.workers.dev.

The video workflow records the deployed app using local Chrome only ([demo/README.md](../demo/README.md)): real mouse and keyboard input, real responses, no edited results. Captions in the side panel are chosen from what each result actually shows, so a fallback is never described as AI.

Recording on 29 November used one browser session and its full allowance (10 Gemini requests): Children's play, Home airing out and Community construction dust returned AI results; Walking returned the labelled fallback twice and is shown as the fallback case. A scripted advisory edit misfired (agent fault) and was cut rather than re-recorded. The narration was generated by the owner with Google AI Studio text-to-speech from a script written to match the recorded results (including the Walking fallback), then placed on the timeline by script. Upload and public playback must still be confirmed in [SUBMISSION_PACKAGE.md](SUBMISSION_PACKAGE.md) before submission; this description does not certify them. The approved competition cut (v2, 3:21) re-edits the same genuine footage into a product story with narration; see [VIDEO_STORYBOARD_V2.md](VIDEO_STORYBOARD_V2.md) and [DEMO_TRANSCRIPT_V2.md](DEMO_TRANSCRIPT_V2.md).

# Demo video v2 — product storyboard (for owner approval; not rendered)

Goal: a product story for a first-time viewer, built only from the genuine production recordings of 29 November (takes 1, 2 and 1b, version fd8d6e90). No new Gemini requests, no app change. `demo/output/final-vo.mp4` stays as the backup. Layout, panel design and fonts unchanged (80:20). "Riya" is an illustrative resident; every input and result shown is the real recording.

Total ≈ **3:03** (under 4:00). Holds are genuine frames held still so results can be read; nothing on screen is edited.

## 1. Scene-by-scene timeline and 4. footage mapping

Take times are seconds within the original recording (`demo/output/<take>/timeline.json`).

| # | Out time | Dur | Footage | What the viewer sees |
|---|---|---|---|---|
| 1 | 0:00 | 9.0 | Card (new headline card) | The problem: three everyday decisions |
| 2 | 0:09.0 | 7.6 | take1 1.0–8.6 | Home screen; Bandra West chosen |
| 3 | 0:16.6 | 6.5 | take1 12.1–18.6 | Outdoor: Walking, Time and travel (rest of today), 5 km |
| 4 | 0:23.1 | 3.4 | take1 18.6–22.0 | "Preparing your plan…" |
| 5a | 0:26.5 | 5.0 | take1 22.0–27.0 | Activity window: around 29 Nov, 8:30 pm IST (model time step) |
| 5b | 0:31.5 | 5.0 | take1 27.0–32.0 | Places: Joggers' Park, under 0.1 km straight-line, hours/access unknown, Google Maps |
| 6 | 0:36.5 | 9.0 | take1 32.0–37.0 + hold 36.5 for 4.0 | Precautions; "Regional forecast included — modeled, not a station or indoor measurement" (stops before the evidence panel opens) |
| 7 | 0:45.5 | 4.7 | take1 42.2–46.9 | Activity changed to Children's play; Update plan |
| 8a | 0:50.2 | 6.0 | take1 46.9–52.9 | **AI-generated advice**: AI explanation block |
| 8b | 0:56.2 | 5.9 | take1 52.9–58.8 | Same frame (static): travel impact sentence readable |
| 8c | 1:02.1 | 9.0 | hold take1 58.0 | Same frame: evening window and options |
| 9 | 1:11.1 | 5.6 | take2 1.0–6.6 | Home → Breathe easier at home → Airing out → submit |
| 10 | 1:16.7 | 2.5 | take2 6.6–9.1 | **AI-generated advice** appears |
| 11 | 1:19.2 | 10.4 | take2 9.1–14.5 + hold 13.5 for 5.0 | "If you can choose when to air out: around 29 Nov, 8:30 pm IST" |
| 12 | 1:29.6 | 6.8 | take2 14.5–21.3 | AI explanation (ventilation, coarse context, lower period, source control) |
| 13 | 1:36.4 | 6.8 | take2 21.3–25.6 + hold 25.0 for 2.5 | "Reduce avoidable indoor pollution sources first · No purchase needed" |
| 14 | 1:43.2 | 3.0 | take2 31.0–34.0 | Clean up your street → Construction dust |
| 15 | 1:46.2 | 6.7 | take2 43.2–49.9 | Description typed: "An uncovered sand pile at the corner site blows dust across the lane every afternoon." |
| 16 | 1:52.9 | 3.0 | take2 49.9–52.9 | Submit → **AI-generated advice** |
| 17 | 1:55.9 | 6.0 | take2 52.9–58.9 | AI explanation; "Ask the contractor to contain dusty materials · Who can act: contractor" |
| 18a | 2:01.9 | 3.9 | take2 58.9–62.8 | Mechanism: covering and controlled dampening |
| 18b | 2:05.8 | 10.0 | hold take2 63.95 | The AI advisory, unedited, in the editor |
| 19 | 2:15.8 | 4.0 | Card (headline) | "Responsible by design" |
| 20 | 2:19.8 | 4.0 | take1 8.1–12.1 | Submit with no activity → "Choose a Mumbai area above and an activity first." |
| 21 | 2:23.8 | 5.8 | take2 34.2–40.0 | 501-character report → refused, counter over limit |
| 22 | 2:29.6 | 5.8 | take1b 13.0–18.8 | Walking request (recovery take) → places and window shown; status "mapped places and reviewed guidance are ready"; no AI block |
| 23 | 2:35.4 | 5.4 | take2 25.6–31.0 | Cooking selected without updating → "Previous choices: update advice to use your changes." |
| 24 | 2:40.8 | 14.0 | Card (headline) | How it works |
| 25 | 2:54.8 | 7.0 | Card (closing) | smogshift · URL |
| end | 3:01.8 | | | |

Renderer work needed (presentation only): a card variant with a headline instead of the wordmark; per-scene panel captions via the existing `cue` override; holds via the existing `holdAt`.

## 2. Voice-over script (paste as 15 paragraphs, Speaker Ludo, same style as before)

Word budget ≈ 2.5 words per second; start times are where each paragraph is placed, and each should end before the next starts (checked at that pace). If the generated voice is faster or slower, I will re-space within the scene windows above.

| VO | Starts | Length | Narration |
|---|---|---|---|
| 1 | 0:00.5 | 29 words, ~11.6 s | In Mumbai's winter smog, families decide every day when and where to go outside, how to keep the air cleaner at home, and what to do about pollution nearby. |
| 2 | 0:12.4 | 14 words, ~5.6 s | SmogShift is a GenAI assistant for all three. Choose your area once; no sign-up. |
| 3 | 0:18.2 | 26 words, ~10.4 s | Riya in Bandra West wants a walk later today, on foot, within five kilometres. SmogShift combines her choices with the regional air forecast and mapped places. |
| 4 | 0:28.8 | 27 words, ~10.8 s | It finds a comparatively lower-pollution window around eight thirty tonight, a regional comparison, not a guaranteed safe time. And nearby places, like Joggers' Park, with straight-line distances. |
| 5 | 0:39.8 | 17 words, ~6.8 s | Precautions come first, and the forecast is a regional model estimate, never a park or indoor reading. |
| 6 | 0:46.8 | 19 words, ~7.6 s | Now Riya switches the activity to children's play, keeping everything else the same. This time, Gemini explains the plan. |
| 7 | 0:54.6 | 44 words, ~17.6 s | It names Rajwanti Modi Children's Park as a close fit and notes that hours and access need checking. Walking itself produces no vehicle exhaust, though that doesn't mean lower exposure. Evening is comparatively better across the region, and a shorter outing stays an option. |
| 8 | 1:12.4 | 21 words, ~8.4 s | At home, the question is when to open the windows. Riya chooses airing out, and her area's forecast is added automatically. |
| 9 | 1:21.0 | 28 words, ~11.2 s | Gemini picks from reviewed actions. Regional estimates are comparatively lower around eight thirty tonight, but essential ventilation should continue whenever needed. The forecast is context, not a command. |
| 10 | 1:33.2 | 16 words, ~6.4 s | And it starts with the source: cut avoidable indoor smoke and emitting products. No purchase needed. |
| 11 | 1:43.6 | 23 words, ~9.2 s | Near her building, an uncovered sand pile at a construction site blows dust across the lane. Riya describes it in her own words. |
| 12 | 1:53.6 | 41 words, ~16.4 s | Gemini identifies who can act, the contractor, and the practical fix: covering materials and controlled dampening can reduce dust becoming airborne. It drafts a polite advisory based on her report, which she can edit and share herself. Nothing is sent automatically. |
| 13 | 2:16.2 | 56 words, ~22.4 s | SmogShift is built to be trusted. Requests without an activity, or reports over five hundred characters, are stopped before anything is sent. When a Gemini answer isn't available, as in the earlier walking request, you still get the places and the time window, clearly marked as reviewed guidance. And changed inputs are flagged until you update. |
| 14 | 2:41.4 | 29 words, ~11.6 s | Under the hood: a Cloudflare Worker and D1 on free plans. Every Gemini call is reserved against persistent quotas first. Code owns the forecast, places and distances; Gemini explains. |
| 15 | 2:55.6 | 5 words, ~2.0 s | SmogShift. Better decisions, cleaner surroundings. |

## 3. Right-panel captions (section · step · heading · body)

| # | Section | Step | Heading | Body |
|---|---|---|---|---|
| 1 | — | card | Winter smog changes everyday plans | When and where to go outdoors · How to keep air cleaner at home · What to do about pollution nearby |
| 2 | SmogShift | Your assistant | One assistant, three decisions | Outdoor plans, home air and community action from your area. No sign-up. |
| 3 | Outdoor planner | 01 / Plan | Riya plans a walk | Bandra West · walking · rest of today · within 5 km |
| 4 | Outdoor planner | 02 / Inputs used | Choices + real data | Her area, activity, time and travel mode, plus the regional PM2.5 forecast and mapped places. |
| 5a | Outdoor planner | 03 / When | A comparatively lower window | Around 8:30 pm the regional estimate is lowest in her range. A comparison, not a safe period. |
| 5b | Outdoor planner | 03 / Where | Nearby places for walking | Real OpenStreetMap places, straight-line distance. Hours and access are flagged to check. |
| 6 | Outdoor planner | Evidence | Precautions first | Regional model estimate (about 45 km). Never a park, station or indoor reading. |
| 7 | Outdoor planner | 04 / Change one input | Walking → children's play | Same area, time and travel. Only the activity changes. |
| 8a | Outdoor planner | 05 / Gemini explains | A park that fits | Gemini names Rajwanti Modi Children's Park as a close fit; hours and access need checking. |
| 8b | Outdoor planner | Travel impact | Walking adds no exhaust | Gemini adds that this does not mean lower exposure or safe travel. |
| 8c | Outdoor planner | Your decision | Plan, adjust or postpone | Evening is comparatively better across the region; a shorter outing or indoor activity remains an option. |
| 9 | Home air advisor | 01 / Ask | When should I air out? | Choose what you're doing at home. Your area's forecast is added automatically. |
| 10 | Home air advisor | 02 / Gemini | Grounded advice | Gemini combines the activity and regional forecast, choosing only reviewed actions. |
| 11 | Home air advisor | 03 / When | A lower-estimate airing time | Around 8:30 pm, regional estimates are comparatively lower. Keep essential ventilation. |
| 12 | Home air advisor | 03 / Why | Context, not a command | Balance necessary ventilation with outdoor conditions. Indoor air is not measured. |
| 13 | Home air advisor | Indoor air | Start with the source | Reduce avoidable indoor smoke and emitting products. No purchase needed. |
| 14 | Community assistant | 01 / Report | A dusty construction site | Pick the scenario and describe what you noticed. |
| 15 | Community assistant | 01 / Report | In her own words | Short and factual: what, where, when. |
| 16 | Community assistant | 02 / Gemini | Draft, not dispatch | Gemini picks reviewed actions and identifies who can act. Nothing is sent. |
| 17 | Community assistant | 03 / Who can act | The contractor | Asked to contain dusty materials at the site. |
| 18a | Community assistant | Direct impact | Fix it at the source | Covering and controlled dampening can reduce dust becoming airborne. |
| 18b | Community assistant | 03 / Advisory | A polite draft you control | Written from her report. Edit it and share it through your own channel. |
| 19 | — | card | Responsible by design | Input checks · Labelled fallbacks · Persistent quotas |
| 20 | Responsible AI | Input check | No activity, no request | The browser asks first. Nothing is sent. |
| 21 | Responsible AI | Input check | Too long is refused | A 501-character report is stopped before any request. |
| 22 | Responsible AI | Labelled fallback | Useful even without AI | No Gemini answer for this walking request, so places and the window are shown as reviewed guidance. |
| 23 | Responsible AI | Honest results | Previous choices flagged | Change an input without updating and the old result is labelled. |
| 24 | — | card | How it works | Cloudflare Worker + D1 on free plans · Gemini calls reserved against persistent quotas first · Code owns forecasts, places and distances; Gemini 3.5 Flash Lite explains · Kill switch, no paid fallback |
| 25 | — | closing card | smogshift | Better decisions. Cleaner surroundings. · smogshift.akshaytelange.workers.dev |

## 5. Official video checklist (docs/DEMO_SUBMISSION_GUIDE.md)

| Req | Status in v2 | Where |
|---|---|---|
| V1 under 4 minutes | Met (≈3:02) | — |
| V2 all three core features | Met | Scenes 3–8, 9–13, 14–18 |
| V3 visible live inputs, real results | Met | Inputs typed/selected on screen; production results only |
| V4 success and invalid/edge cases | Met | Successes 8, 10–13, 16–18; edge cases 20, 21, 22, 23 |
| V5 identifiable GenAI | Met | "AI-generated advice" label and "AI explanation for your choices" blocks in 8, 10/12, 16/17; narration says when Gemini responds and when it did not |
| V6 AI responses change with inputs | **Partly met** (see 6) | Scene 7→8: changing walking to children's play changes the shortlist and yields a Gemini explanation specific to children's play; Community AI text reflects the typed report |
| V7 readable inputs, outputs, evidence | Met | Holds on results (8c, 11, 13, 18b); evidence statement in 6 |
| V8 public Drive / unlisted YouTube | Owner, at upload | — |
| V9 incognito playback | Owner, after upload | — |
| V10 quota reserved within caps | Met | One session, 10/10 requests, no cap change; v2 needs no new requests |

## 6. What the existing footage cannot show

1. **Two Gemini explanations for the same feature with different inputs.** Walking returned labelled fallback twice, so there is no AI Walking explanation to compare with the Children's play one. V6 is shown through the changed shortlist plus an input-specific AI explanation, and through the Community advisory reflecting the typed report, not through a side-by-side pair of AI texts.
2. **The Children's play places list.** It is below the recorded view; the park appears only by name in the AI explanation.
3. **The "Reviewed general guidance" badge** in the Walking results is above the recorded scroll position. Fallback is visible through the status line ("mapped places and reviewed guidance are ready") and the missing AI block; the narration and panel state it explicitly.
4. **Editing and copying the advisory.** Not re-recordable without another AI request; the genuine unedited advisory is held instead.
5. **The opened evidence panel** is left out on purpose: it shows an interpolated 9:30 am value (36.4 µg/m³) beside a 44–60 µg/m³ range computed from model time steps, which a viewer could read as a contradiction without explanation.
6. **Chronology:** scenes 20 and 22 come from earlier/later moments than the scenes around them; they sit in a separate "Responsible by design" section introduced by its own card, so no sequence is implied.

# SmogShift demo video — transcript

The video has no audio. All explanatory text appears in the right-hand panel; the left side is the live deployed app (smogshift.akshaytelange.workers.dev) recorded on 29 November 2026. Duration 2:13.

**0:00** — Title card: smogshift. Air-quality decisions for Mumbai. A live walkthrough of the deployed app.

**0:03** — Introduction · Mumbai prototype: **Air-quality decisions, explained**. Plan an outing, act at home or raise a local issue. No sign-up: choose an area once.

**0:10** — Outdoor planner · Input check: **Validated before sending**. Submitting without an activity is stopped in the browser. Nothing is sent.

**0:14** — Outdoor planner · 01 / Input: **Plan an outing**. Walking in Bandra West, within 5 km straight-line distance, for the rest of today.

**0:20** — Outdoor planner · 02 / GenAI: **Contextual reasoning**. Gemini receives the activity, travel preferences, regional forecast and mapped places, and explains which options fit.

**0:24** — Outdoor planner · Labelled fallback: **Reviewed guidance, not AI**. AI was unavailable for this request, so the app shows clearly labelled reviewed guidance instead.

**0:28** — Outdoor planner · 03 / Result: **Real places, honest distances**. Ranked by activity fit and straight-line proximity, not route distance or walking suitability. Unknown hours and access are flagged.

**0:33** — Outdoor planner · Your choice: **Adjust, not just avoid**. Precautions suggest a shorter outing, a later time or an indoor alternative, without treating any number as safe.

**0:37** — Outdoor planner · Evidence: **Model estimate, not a reading**. Regional PM2.5 from Copernicus CAMS via Open-Meteo, about a 45 km grid. Not a station or park measurement.

**0:43** — Outdoor planner · 04 / Change one input: **Same plan, new activity**. Only the activity changes to children's play. Watch the shortlist and explanation update.

**0:49** — Outdoor planner · 05 / Result: **The AI response follows your input**. Places and explanation now reflect children's play, from the same deterministic shortlist rules.

**1:02** — Home air advisor · 01 / Input: **Act at home**. Choose what you are doing. Equipment details are optional.

**1:05** — Home air advisor · 02 / GenAI: **Grounded advice**. Gemini combines your activity with the regional forecast and selects from reviewed actions only.

**1:08** — Home air advisor · 03 / Result: **When to air out**. A comparatively lower regional estimate in the next 12 hours, from model time steps.

**1:14** — Home air advisor · 03 / Result: **Practical steps, explained**. Reviewed steps with a labelled AI explanation. Indoor air is never claimed as measured.

**1:21** — Home air advisor · Indoor air: **Start with the source**. Cut avoidable indoor sources and keep necessary ventilation. No purchase needed.

**1:25** — Home air advisor · Inputs changed: **Results stay honest**. Changing an input without updating labels the earlier result as previous choices.

**1:32** — Community assistant · 01 / Input: **Raise a local issue**. Pick a scenario and describe it in up to 500 characters.

**1:34** — Community assistant · Input check: **Too long is refused**. A 501-character report is stopped before any request is sent.

**1:43** — Community assistant · 01 / Input: **Raise a local issue**. A short, factual description of what was noticed.

**1:49** — Community assistant · 02 / GenAI: **Draft, not dispatch**. Gemini selects reviewed actions and drafts a polite advisory. Nothing is sent automatically.

**1:53** — Community assistant · 03 / Result: **Who can act**. Actions you can take and requests for the responsible party, with an AI explanation.

**1:58** — Community assistant · Direct impact: **Fix it at the source**. Covering materials and controlled dampening can reduce dust becoming airborne. The request goes to the party who can act.

**2:02** — Community assistant · 03 / Result: **Edit, copy, share yourself**. The advisory is editable. Copy it and send it through your own channel.

**2:03** — Community assistant · 03 / Result: **A draft you control**. The AI-drafted advisory is editable before you share it through your own channel. Nothing is sent automatically.

**2:09** — Title card: smogshift. Gemini on Cloudflare Workers and D1, free plans, persistent quotas. Code owns the data; Gemini explains. smogshift.akshaytelange.workers.dev

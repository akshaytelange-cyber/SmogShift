# SmogShift voice-over script (final video, 2:13.7)

Generate **one audio file per clip** in Google AI Studio (Generate speech), same voice and style for all, and save them as `vo-01.wav` … `vo-11.wav`. Each clip starts at the time shown and should finish within its window (about 2.5 words per second). If a clip runs a little long, the renderer can hold a frame or lengthen the closing card; it will not speed up speech.

Suggested settings: single speaker; voice **Charon** (informative) or **Kore** (firm); style instruction: *"Read in a calm, clear, professional product-demo tone, moderate pace, short natural pauses between sentences."*

| Clip | Starts | Window | On screen | Narration |
|---|---|---|---|---|
| vo-01 | 0:00 | 10 s | Title, home screen, area choice | SmogShift turns Mumbai's air-quality forecast into everyday decisions. No sign-up: pick an area once, then choose a feature. |
| vo-02 | 0:10 | 10 s | Empty submit refused; Walking, 5 km | Outdoor planner first. Submitting without an activity is stopped in the browser, so nothing is sent. I choose walking, within five kilometres. |
| vo-03 | 0:20 | 8 s | Submit; labelled fallback | Gemini gets my choices and the regional forecast. This time AI was unavailable, so the app shows clearly labelled reviewed guidance. |
| vo-04 | 0:28 | 15 s | Places, precautions, evidence and limits | The places are real OpenStreetMap locations, ranked by straight-line distance, never invented travel times. Precautions come first, and the forecast is a regional model estimate, not a station reading. |
| vo-05 | 0:43 | 19 s | Children's play; AI explanation | Now I change one input: children's play. This time Gemini responds. It names a nearby children's park, notes that walking produces no vehicle exhaust without claiming lower exposure, and points to a comparatively better evening window. |
| vo-06 | 1:02 | 12 s | Home: Airing out; airing window | At home, I choose airing out. Gemini combines it with the regional forecast, picks only reviewed actions, and shows a comparatively lower time to air out. |
| vo-07 | 1:14 | 18 s | AI explanation; source control; previous choices | The explanation balances necessary ventilation with outdoor conditions and starts with reducing indoor sources, with no purchase needed. Indoor air is never claimed as measured. If I change an input without updating, the old result is labelled as previous choices. |
| vo-08 | 1:32 | 17 s | Community: construction dust; 501-character refusal; typing | For a community issue, I report construction dust. A report over five hundred characters is refused before anything is sent. A short, factual description is enough. |
| vo-09 | 1:49 | 14 s | AI action plan; who can act; source fix | Gemini selects reviewed actions and identifies who can act: here, the contractor. Covering materials and controlled dampening can reduce dust at the source. |
| vo-10 | 2:03 | 6 s | Advisory draft | It drafts a polite advisory I can edit and share myself. Nothing is sent automatically. |
| vo-11 | 2:09 | 4.5 s (card extends if needed) | Closing card | Built on free plans with persistent quotas. Code owns the data; Gemini explains. |

Accuracy notes (keep if you edit the wording): Walking showed the labelled fallback, not AI; only Children's play produced the Outdoor AI explanation; distances are straight-line; the forecast is a regional model estimate (about 45 km), not a station, park or indoor reading; nothing is sent automatically from Community.

Used on 29 November: one consolidated file split at measured pauses (`demo/vo-split.mjs`); vo-05 starts at 0:44.5 so "This time Gemini responds" meets the AI result; closing card lengthened to 6 s for vo-11. Edit: `demo/edits/final-vo.json`; sync check: `demo/verify-audio.mjs`.

When the files are ready, put them in `C:\Users\ADMIN\Projects\SmogShift-Deploy\demo\audio\` (Git-ignored) and tell me. I will measure each clip, place it at its start time, adjust holds only where a clip overruns, re-render the MP4 with AAC audio, and verify sync, duration (under 4:00) and playback. The on-screen panel stays as the caption track, and the transcript will be updated to match the spoken words.

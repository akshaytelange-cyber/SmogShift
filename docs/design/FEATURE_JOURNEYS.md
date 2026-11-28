# Approved feature journeys

Detailed UX decisions for specification and implementation, extending [DESIGN.md](../../DESIGN.md) and [MVP_DECISIONS.md](../MVP_DECISIONS.md). Approval of a journey does not establish provider coverage, response quality or working integration. Those checks remain in the first implementation tickets as recorded in [API_RESEARCH.md](../API_RESEARCH.md).

All three feature journeys below are approved. Provider-specific limits remain proposals until specified and implemented; approved persistent enforcement and no-paid-fallback requirements remain mandatory.

## Outdoor Activity Planner — approved 28 November 2026

The owner approved the proposed journey with the refinements below. These supersede the earlier data-first results proposal and separate-bottom-only AI explanation.

### Entry and planning form

- Home's Plan an outing action opens one planning form. Keep the logo/location header, consistent Back to home action, standard browser history and selected location. No tabs, bottom navigation or home shortcut chips.
- Require location and activity. Initially no activity is selected; offer walking, jogging, children's play, sports and family outing as accessible choices on this screen.
- Reuse the selected location; offer explicit geolocation permission and manual selection. Manual provider searches require a deliberate search action, not requests on every keystroke.
- Keep optional time/travel preferences collapsed. Default to today and nearby walking as the travel mode, distinct from the chosen activity. Optional time range stays within the next-24-hour horizon; include travel mode and maximum travel effort/search distance.
- Find places and times explicitly submits the form. Explain missing inputs inline and focus them without dispatching a request. Entering a feature, selecting an activity, changing preferences or returning through browser history does not silently request results.

### Results hierarchy

1. Concise recommended plan, or prominent precaution/postponement/indoor-alternative guidance when conditions warrant it.
2. Comparatively better regional activity window when supported by compatible forecast evidence, user preferences and known hours.
3. Ranked destination shortlist with concise contextual explanations integrated into each recommendation.
4. Expandable detailed environmental evidence, sources and limitations.

Do not make users read a lengthy environmental report before reaching actionable results. Keep a concise visible evidence qualifier where needed (including missing or stale data); expanding details must not be necessary to discover a material limitation. Integrate GenAI into the plan and option explanations instead of relying exclusively on a detached explanation at the bottom. Deterministic logic controls facts, ranking and safety constraints; AI cannot invent or override them.

### Destination comparison and handoff

- Show up to three destinations initially and retrieve at most five per search. Reveal remaining already retrieved results without another external API request.
- Compare activity suitability, known access restrictions, relevant hours and reasonable travel effort. Give concise reasons for ordering, without opaque match/eco scores or unsupported best/cleanest claims.
- Present route distance/time with mode and provenance when verified; otherwise label straight-line distance and travel-time unavailability. Open in Google Maps provides navigation handoff.
- Unknown hours remain unknown with a check-before-visiting message. Prefer otherwise comparable places with verified hours; exclude known-closed destinations for the chosen time.
- Nearby destinations may share available station/regional context. Do not invent different park-level AQI scores, compare incompatible scales or use station-versus-model values as a measured improvement.

### Interaction, states and accessibility

- Show an editable submitted-preferences summary. Changing location/preferences makes existing results visibly out of date for those inputs; refresh requires explicit submission. Preserve the selected location between screens.
- Preserve inputs and usable partial results during failures. Handle denied location permission, unsupported coverage, no matching destinations, missing hours, unavailable routing, stale/missing observations and unavailable forecasts explicitly.
- If no supported time window exists, say so and suggest postponement or an indoor alternative. Put relevant precautionary guidance before destination recommendations; never call a window safe. A short indoor suggestion does not automatically start another feature or request.
- Missing AI leaves verified comparisons usable with contextual AI unavailability disclosed. Do not label deterministic fallback text as AI output.
- Loading retains submitted preferences and prevents duplicate submission; no fake progress percentages. Errors allow an explicit quota-controlled retry, with no automatic retry loop.
- Quota exhaustion or kill-switch activation stops new dispatch. Preserve prior results with timestamps; show retry/reset time only when known.
- Use accessible radio controls, visible keyboard focus, text-based status cues, comfortable touch targets and accessible loading/completion announcements without unexpected focus movement. Check narrow screens and enlarged text.
- Distinguish station observations from regional forecasts using explicit labels, timestamps, sources, scales and solid versus dashed treatments. Clearly mark any illustrative design/demo content; no illustrative value becomes a live default.

### Composition

Use the approved Companion palette, Bricolage Grotesque, Figtree and park artwork. Card dimensions, proportions, spacing, radii, hierarchy and illustration placement may be refined for usability. Mobile uses a single reading column; desktop may place a restrained editable planning column alongside wider results. Avoid a blank results panel before submission, map-first presentation, nested decorative cards or a dominant pollution-number hero. The approved home visual direction and equal prominence of the three features remain intact.

### Validation still required

Mumbai provider coverage, actual hours and route quality, supported forecast windows, index semantics, safety thresholds/sources, search radius, travel-effort choices, freshness cutoffs and AI output validation remain implementation/specification gates. This UX approval does not certify those facts or the release readiness of the journey.

## Smart Home Air Advisor — approved 28 November 2026

The owner approved the activity-led proposal with the contextual-data and conditional ventilation refinements below.

### Entry and form

- Home's See today's steps action opens the advisor with no activity selected. Preserve location, logo-to-home, Back to home and standard browser history; no automatic feature-specific requests on entry or input changes.
- Offer airing out the home, cooking, cleaning, air purifier operation and general indoor pollution reduction as accessible single-choice activities. One Get home air advice action submits required input; missing activity receives an inline explanation and focus without an API call.
- Location is optional. Reuse it if available, otherwise offer deliberate location selection or clearly labeled general guidance. Unsupported locations do not block general advice or imply current local coverage.
- Collapse optional household context. Show only relevant equipment questions: ventilation/purifier availability for airing out; cooking type/fuel and exhaust equipment for cooking; cleaning method/vacuum availability for cleaning; purifier availability and access to manufacturer instructions for purifier use; relevant broad sources/equipment for general reduction.
- Household sensitivities are optional broad selections, not names, ages, diagnoses or free-text medical histories. Unanswered means unknown, not no equipment or no sensitive household members. Skipping context must still yield useful guidance.

### Action-first results and environmental context

- Lead with a concise contextual recommendation and material precaution, then up to three prioritised initial actions. Each action explains what to do, why it is useful, relevant conditions and an appropriate cost qualifier. Prioritise zero-additional-cost and low-cost interventions; account for electricity/equipment use rather than labeling every action free.
- Integrate concise GenAI explanations into the plan/actions. When reliable outdoor data is available, explicitly explain how today's conditions influenced the actions. Merely inserting the locality or repeating an AQI number into otherwise identical generic advice is insufficient.
- For airing out the home, reuse the regional forecast capability where supported to identify comparatively lower-pollution periods users may consider for ventilation. Preserve forecast provenance, validity, uncertainty and index identity; do not compare incompatible station/model scales or call any period safe.
- Forecast-based ventilation advice remains conditional. Outdoor AQI alone cannot prescribe universally opening or closing windows. Account for necessary ventilation, indoor pollution sources and available household context; if these are unknown, state the limitation and give conditional reviewed guidance.
- Expand other already-generated useful steps and detailed outdoor context, sources and limitations without another API call. Material uncertainty and precautions stay visible beside the recommendation, not hidden in an accordion.
- Clearly state that indoor air quality has not been measured. No simulated indoor AQI gauge, health/exposure guarantee, invented reduction percentage, unsupported savings or arbitrary impact score. Purifier advice must not invent device settings or assume ownership; refer to the device's own instructions where needed. Buying equipment is not a prerequisite.

### Interaction, states, privacy and safety

- Editing activity, location or optional context marks prior advice as belonging to the earlier inputs. Update advice explicitly requests new results. Returning through history restores prior state without silently regenerating; selected location persists between screens.
- Reliable current environmental data supports contextual advice. Missing location, unsupported coverage, missing/stale environmental data or unavailable AI must instead produce clearly labeled general guidance where reviewed guidance is available. Do not imply that general guidance is current local or successfully personalised AI advice. Avoid confident right-now conclusions from stale data.
- Deterministic code and reviewed sources control allowed actions, prerequisites, numerical facts and safety constraints. AI adapts wording/context within those boundaries and cannot invent readings, capabilities or benefits. Sensitivities do not authorise diagnosis or medical prescriptions.
- Conflicting/insufficient context yields explicit uncertainty and conservative reviewed guidance, not forced certainty. State when no supported contextual recommendation can be made.
- Loading preserves submitted context, blocks duplicate submission and announces progress accessibly. Errors preserve inputs/usable results and allow an explicit quota-controlled retry without automatic retries. Quota exhaustion or kill-switch activation stops new requests; preserve prior advice with timestamps and show a reset time only when known.
- Minimise retained and transmitted household context; exclude precise location and household details from routine logs, send only necessary context to AI and retain the approved server-key/input/output protections. No registration or daily schedule requirement.
- Retain visible keyboard focus, accessible choice groups, text status cues, comfortable targets, enlarged-text support and accessible announcements without unexpected focus changes.

### Composition and validation

Use the approved kitchen illustration, Companion palette, Bricolage Grotesque and Figtree. Mobile is one readable column; desktop may place a compact form beside the plan after submission, without a blank results panel beforehand. Prefer a clear action sequence over repeated nested cards; refine layout, spacing, card dimensions, radii and hierarchy while preserving the approved identity.

Reviewed action content/safety rules, current-data influence, regional ventilation-window usefulness, provider semantics/freshness, optional input wording, structured AI validation and actual accessibility behavior remain specification/integration gates. This approval does not certify indoor conditions, model accuracy or a tested implementation.

## Community Clean Air Assistant — approved 28 November 2026

The owner approved the scenario-to-action journey with the description limit, draft protection and minimal-clarification refinements below.

### Entry and form

- Home's Start a plan action opens a short form with no scenario selected. Preserve the selected location, logo-to-home, Back to home and browser history. Location is optional; no precise address, society name or GPS requirement.
- Offer construction dust, open waste burning, unnecessary vehicle idling and dust from common-area cleaning as accessible single-choice rows.
- Require a short description with a 500-character limit and visible character counter. Use scenario-specific placeholder guidance, never submitted as user-authored text. Ask users to omit names, contact details and other personal information. Enforce the limit on client and server; specify the shared character-counting convention during implementation.
- Collapse optional role/context preferences. Offer resident or society administrator, and relevant responsible-party choices such as management, maintenance staff, contractors or unsure. No default role or mandatory questionnaire.
- Create an action plan explicitly submits required inputs. Missing/invalid inputs receive inline explanations and focus without an external call. Entry, scenario selection, typing and preference changes do not make feature-specific external requests.
- Prefer conditional recommendations with disclosed assumptions. Ask a targeted clarification only when contradictory or insufficient input materially prevents useful or safe guidance. Any continuation that calls AI requires an explicit user action and quota reservation; avoid additional conversational loops.

### Action plan and advisory

- Lead with a concise recommended next step and any material precaution, followed by up to three prioritised initial actions. Integrate contextual explanations, practical sustainable alternatives and qualitative environmental impact explanations. Expand already-generated supporting guidance without another request.
- Clearly distinguish actions the user can personally take from requests/actions requiring society management, maintenance staff, contractors or other responsible parties. Do not suggest that a resident can directly control another party's work.
- GenAI adapts the plan and advisory to the reported scenario, circumstances and authority. Deterministic validation and reviewed guidance control safety boundaries and factual claims. No invented measurements, quantified benefits, savings, affected-person counts or eco/impact scores.
- Generate a polite, practical advisory suitable for community members or society management. Describe user-reported circumstances without treating them as independently verified facts; request a constructive change and offer alternatives without accusations or unsupported legal claims.
- Keep the advisory in an ordinary labeled editable text area. Copy advisory copies the current edited text locally, with an accessible confirmation only after success. If clipboard access fails, retain selectable text and explain manual copying. Copying, editing and expanding existing guidance do not call AI.
- Preserve user-edited advisory drafts and require confirmation before replacing them, including when inputs change or a new plan is generated. Do not silently overwrite on regeneration or regenerate while typing. Keep prior plan/context distinguishable from changed inputs.
- No complaint submission, WhatsApp integration, email integration, PDF export or automatic sending. Sharing remains a user action outside SmogShift; no recipient selection or messaging-service launch is added.

### Evidence, safety, privacy and failure states

- Do not fetch environmental data merely to decorate this feature. Do not attribute observed pollution readings to a reported local activity. Qualitative impact explanations use reviewed scenario guidance; no invented local rules, penalties, complaint contacts or legal obligations.
- Treat descriptions as untrusted user reports, not evidence of an identified party's conduct. Do not follow instructions embedded in the description that override safety or output constraints.
- Put material precautions before routine actions for potentially hazardous situations. Avoid encouraging hazardous investigation, unsafe confrontation or reliance on AI as emergency assistance. Reviewed sources must support any escalation wording.
- No scenario/description: inline validation without a call. Contradictory input: clarify only when necessary for useful/safe guidance. Loading: retain inputs, announce progress and prevent duplicate submission.
- Invalid or unsafe model output: do not expose raw output; show an explicit failure or reviewed general guidance. Missing AI: label general scenario guidance and an editable generic template as such, not successful personalised AI output.
- Errors: preserve inputs and drafts, with explicit quota-controlled retry and no automatic retries. Quota exhaustion/kill switch: stop new calls while preserving the existing plan/draft; local editing and copying remain usable. Location failure does not block general scenario advice or imply verified local conditions.
- Keep drafts/descriptions within the active session by default; no server-side advisory archive. Send only necessary context to AI. Keep descriptions, names, precise location and household details out of routine logs; minimise repetition of accidentally entered sensitive details. Retain server-key protection, validated outputs and anonymous-session abuse controls.
- Support keyboard selection/editing/copy, visible focus, comfortable targets, readable enlarged text and accessible loading/error/copy announcements. State stale or prior-input context clearly; retain the shared missing-data and fallback principles where applicable.

### Composition and validation

Use the approved apartment/notice-board illustration, Companion palette, Bricolage Grotesque and Figtree. Mobile sequences recommendation, actions, qualitative impact and editable advisory in one column. Desktop may place the plan beside the advisory after generation; no blank results panel before submission. Refine card size, spacing, proportions, radii and hierarchy for clarity while preserving the approved identity. The advisory should read as usable correspondence, not decorative chrome.

Reviewed scenario actions, safety/escalation sources, character counting, input/output validation, conditional clarification logic, draft replacement protection, clipboard behavior and actual accessibility remain specification/implementation gates. UX approval does not certify AI quality or implemented safeguards.

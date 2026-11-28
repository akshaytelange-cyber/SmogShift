# Confirmed MVP decisions

Confirmed by the project owner on 28 November 2026 after the grill-with-docs interview. All 18 recommendations were accepted; Mumbai is the launch city. These decisions refine [PRODUCT_BRIEF.md](PRODUCT_BRIEF.md). [API_RESEARCH.md](API_RESEARCH.md) is supporting research, not evidence of tested integrations.

## Submission framing

Deliver a working competition prototype using available free resources by 29 November 2026, 11:59 PM IST. Keep all three core feature journeys functional. Explain resource constraints and limitations in the app and demonstration video; disclose incomplete capabilities rather than presenting them as working.

The three feature journeys and their separation from provider integrations are intended to support later provider changes. Provider independence is a design intention, not a claim that every provider can be substituted without changing code, licensing, data semantics or cost controls. Avoid speculative abstraction for hypothetical providers.

## Accepted interview decisions

| ID | Confirmed decision |
|---|---|
| 01 | Use strict zero billing: free services with billing disabled. Google Maps URLs provide navigation handoff. Billing-enabled Google APIs require a separate explicit approval. |
| 02 | Validate the Outdoor Planner in Mumbai before claiming broader Indian coverage. Clearly disclose unsupported or incomplete coverage elsewhere. |
| 03 | Nearby destinations can share station observations and regional forecasts. Show station identity, timestamp, proximity and limitations. Different destination AQI scores require independent, comparable spatial evidence. |
| 04 | Integrate one observed-data provider, selected between CPCB and OpenAQ after Mumbai coverage/freshness checks, and one regional forecast provider, conditionally Open-Meteo. Add a second observation provider only for a demonstrated requirement. |
| 05 | Show an explicit unavailable state when data fails. Any source change preserves source, time and index identity. Observed readings, modeled values and differing AQI scales remain distinguishable. |
| 06 | Rank destinations by activity suitability, known access restrictions, applicable opening hours and reasonable travel effort. Use air quality differences only when supported. Explain ranking; do not recommend distant destinations solely for lower reported AQI. |
| 07 | Attempt only HeiGIT for in-app routing estimates, conditional on current free terms, quotas and Mumbai route tests. If unavailable, show labeled straight-line distance and Google Maps handoff; disclose that in-app route time is incomplete. |
| 08 | Destinations with unknown hours may appear with a check-before-visiting message. Prefer otherwise comparable places with verified hours. Exclude known-closed destinations for the selected time; unknown does not mean open. |
| 09 | Compare forecast windows within the next 24 hours, the selected time range and known opening hours. Describe comparatively better conditions, never guaranteed safe exposure. If no suitable window is supported, suggest postponement or an indoor alternative. |
| 10 | Outdoor required inputs: location and activity. Default to today and nearby walking; optional time range, travel mode and maximum travel effort. Location permission is requested when chosen, manual location remains available, and no daily schedule is required. |
| 11 | Home required initial input: household activity. Reuse selected location for outdoor context. Sensitivities and equipment are optional; ask relevant follow-ups only when useful. Advice remains useful with optional fields skipped. |
| 12 | Community inputs: one of the four approved scenarios and a short description. Ask follow-ups only when material. Return practical actions and an editable advisory for manual copying; no automatic sending or complaints. |
| 13 | GenAI explains outdoor trade-offs, tailors home advice and drafts community advisories. Deterministic code handles facts, ranking constraints and validation. Gemini Free is the sole initial AI integration; assess Workers AI only if Gemini Free is unavailable. |
| 14 | Health guidance is general, sourced and precautionary. Sensitivities can make advice more cautious, without diagnosis, medical prescriptions, exposure guarantees or claims of actual indoor AQI. GenAI cannot override reviewed safety boundaries. |
| 15 | Use TypeScript, a small React/Vite frontend, one Cloudflare Worker backend and D1, conditional on verified Free-plan access. Avoid a separate backend host or database service. See ADR-0001. |
| 16 | Atomically reserve persistent anonymous-user and global daily/monthly allowances before every external attempt; add short-term throttling. Include retries and provider-specific units, with bounded AI token reservations. Stop calls on storage failure, limit exhaustion or kill-switch activation. Numerical limits follow actual quota verification. See ADR-0003. |
| 17 | Use signed anonymous sessions plus secondary IP throttling, without claiming unique-human identification. Minimise data retention; exclude precise location and household details from routine logs. Send only necessary context to Gemini. Device preference storage has a clear reset. Protect server keys, validate inputs/AI outputs and obey provider cache terms. |
| 18 | Submission requires end-to-end working journeys for all three features, real sourced environmental data, meaningful GenAI, destination discovery, navigation handoff, editable advisory, accessible mobile flows and tested quota enforcement. Demonstrate missing-data and exhausted-quota behavior; disclose missing travel times/hours. |

## Unverified assumptions and specification work

Detailed feature UX approvals are recorded in [design/FEATURE_JOURNEYS.md](design/FEATURE_JOURNEYS.md). The Outdoor Planner was approved with action-first results, integrated contextual explanations and expandable evidence; provider checks below remain separate from UX approval. Consult the account verification updates in API_RESEARCH.md for subsequent owner-reported account facts.

The Home Air Advisor journey is also approved: optional location/household context, activity-led input, up to three initial actions, explicit influence from reliable outdoor conditions, conditional regional ventilation windows and labeled general guidance when context/data or AI is unavailable. The journey record owns the detailed interaction and safety requirements.

All three feature journeys are now approved, including Community's 500-character description, optional role/context, personal-versus-responsible-party actions, protected editable advisory and local copying. Clarify only when input materially prevents useful/safe guidance; no complaint submission, WhatsApp/email integration, PDF export or automatic sending. See the journey record for details.

The interview did not live-test integrations or deployment. Subsequent owner-reported account checks in API_RESEARCH.md verify Cloudflare dashboard allowances, Gemini Free/project quotas and key creation, CPCB registration/sample reachability and OpenRouteService key/displayed quotas. Remaining capability checks are deferred to the first implementation tickets:

- Gemini Free and dashboard quotas are owner-verified; confirm the preferred model's exact API identifier, request eligibility, structured-output behavior and live quality/latency. If unavailable, assess the deferred free AI replacement before claiming GenAI functionality.
- Check CPCB/OpenAQ Mumbai stations, timestamps, pollutants, data semantics and API access. Select one observed-data provider from evidence. A feed named AQI must not be assumed to return a valid aggregate Indian AQI without inspecting its fields and calculation requirements.
- Confirm Open-Meteo terms fit the competition use, attribution and Mumbai forecast usefulness. Regional forecasts cannot establish park-level differences.
- OpenRouteService Basic key creation without an upgrade and displayed quota totals/rates are owner-reported. Confirm the supported HeiGIT endpoint, quota renewal periods/units, terms, attribution and Mumbai Matrix walking/driving quality in integration tickets.
- Verify Mumbai destination discovery and hours completeness. Finalise explicit access, freshness, search-radius, travel-effort and ranking rules in the specification using real responses. Missing values remain unknown.
- Cloudflare Free dashboard allowances are owner-verified; validate D1 reservation behavior under concurrent requests. Finalise the proposed numerical request/token/provider-unit limits from API_RESEARCH.md with headroom below actual allowances; define reset periods and anonymous-session retention in the specification.
- Review the safety guidance sources, stale-data thresholds, cache permissions and retention before release. Safety claims require evidence even in a prototype.
- UI/UX exploration continues separately in Claude Design. Impeccable may be considered during frontend implementation; no additional UI framework or tool is selected by this decision record.

## Acceptance evidence to retain

Record provider checks and timestamps, implementation tickets, test results and handoff notes in the repository. A prototype disclaimer does not turn an unimplemented journey, invented field or rule-based-only response into a passing GenAI feature. Keep the public repository below 10 MB and complete the deployed app, accessible video and LinkedIn submission materials required by the product brief and AGENTS.md.

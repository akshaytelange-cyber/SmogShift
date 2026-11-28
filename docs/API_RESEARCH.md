# API and deployment research

Architecture approval update: [MVP_DECISIONS.md](MVP_DECISIONS.md) records the owner's accepted strict-zero-billing Mumbai prototype decisions. Use it for approved scope; the provider findings and live verification gaps below remain research rather than proof of working integrations.

Checked 28 November 2026 against provider documentation, with the owner's account-level verification results recorded below. This document does not authorise enabling billing or deployment. Published limits can change; recheck actual project quotas before implementation.

## Account-level verification update (28 November 2026)

### Dashboard-verified facts reported by the project owner

Source: the project owner's direct dashboard checks supplied in this chat. These account-specific results supersede earlier requests below to confirm Free-plan access and dashboard allowances. They have not been independently inspected or tested through API calls by the coding agent.

| Cloudflare service | Verified Free dashboard allowance |
|---|---|
| Workers | 100,000 requests/day |
| Observability | 200,000 events/day |
| D1 databases | 10 databases |
| D1 rows read | 5 million/day |
| D1 rows written | 100,000/day |
| D1 storage | 5 GB total |

No application or database has been created. Dashboard verification establishes displayed allowances, not working deployment, database bindings or enforcement under concurrent requests. Observability events are a separate allowance from Worker requests.

Google AI Studio account state reported by the owner:

- A dedicated SmogShift project has been created.
- A Gemini API key has been created. The secret value is not recorded in this document.
- Free tier is confirmed; paid billing has not been enabled.

| Model display name in the verified dashboard | Requests/minute (RPM) | Tokens/minute (TPM) | Requests/day (RPD) |
|---|---:|---:|---:|
| Gemini 3.5 Flash Lite | 15 | 250,000 | 500 |
| Gemini 3.1 Flash Lite | 15 | 250,000 | 500 |
| Gemini 3.8 Flash | 5 | 250,000 | 20 |
| Gemini 4 Hydrogen | 5 | 250,000 | 20 |

These are account-dashboard values, not universal provider promises or verified API model identifiers. They do not establish that different models provide independent additive quota pools.

**Preferred model:** Gemini 3.5 Flash Lite, conditional on verifying the exact API model identifier, model-specific free-tier eligibility for the intended request, structured output support and live response quality. The project's confirmed Free tier and the displayed model quota do not replace these integration checks. Gemini 3.1 Flash Lite has a recorded allowance but is not an automatic fallback selection; the smaller daily quotas of the other displayed models are not the proposed application budget.

**Grounding restriction:** Map grounding and Search grounding for Gemini 3 and newer have zero available free quota in this account. Do not enable or invoke either tool. Grounding is excluded from the prototype request configuration; the model receives only the context supplied by the application. No paid fallback is permitted.

### Proposed application-level limits — not implemented or tested

These proposed limits apply to Gemini inference attempts across all three feature journeys. They are application controls, not changes to provider quotas or a claim that all other external APIs share Gemini's allowance. Other providers still require their own unit-aware reservations and verified limits.

| Application control | Proposed value or behavior |
|---|---|
| Global requests/minute | 5 |
| Global input tokens/minute | 25,000 |
| Global requests/day | 100 |
| Global requests/month | 1,000 |
| Requests per anonymous session/hour | 5 |
| Maximum output tokens/request | 2,048 |
| Automatic retries | None initially |
| Paid fallback | None |
| Quota reservation | Persistently and atomically reserve before every request |
| External API kill switch | Stop external calls when enabled |

The monthly cap is independent of the daily cap; reaching either stops further applicable requests. Reserve before dispatch, including concurrent requests; fail closed on reservation/storage failure. These limits are proposed and have not been approved as implemented safeguards, configured in a provider console or exercised under load. No automatic model switch may bypass the global budget.

### CPCB / Data.gov.in verification reported by the owner

- Account registered and personal API key generated. No secret value is recorded here.
- A public sample API request returned HTTP 200 with JSON. This establishes sample endpoint reachability, not successful authenticated Mumbai data retrieval.
- A Mumbai-specific filtered request was unsuccessful and requires integration validation; the cause has not been established.
- Mumbai station coverage, data freshness, pollutant fields and aggregate AQI availability remain unverified. Do not infer aggregate Indian AQI support from the feed name or the sample response status.

### OpenRouteService / HeiGIT verification reported by the owner

A Basic API key was generated without purchasing an upgrade. No secret value is recorded here. The dashboard showed:

| API | Displayed total quota | Requests/minute |
|---|---:|---:|
| Directions V2 | 2,000 | 40 |
| Matrix V2 | 500 | 40 |

The renewal periods for the displayed total quotas remain unverified; do not label them daily or monthly based on earlier staging documentation. Prefer Matrix V2 for distance and duration from one origin to multiple outdoor destinations. This is the selected integration approach, not proof of successful Mumbai routing.

The dashboard announces migration from `api.openrouteservice.org` to `api.heigit.org`. Verify the current supported endpoint, authentication and profiles in the first routing integration ticket. Terms, quota renewal periods and Mumbai walking/driving route quality also require integration checks. Key creation without an upgrade does not establish every service's billing terms or usage permissions.

### Proposed Matrix API application limits — not implemented or tested

| Application control | Proposed value or behavior |
|---|---|
| Global Matrix requests/day | 50 |
| Global Matrix requests/month | 500 |
| Global Matrix requests/minute | 5 |
| Maximum destinations/search | 5 |
| Automatic retries | None initially |
| Quota reservation | Persistent atomic reservation before dispatch; mandatory |
| External API kill switch | Mandatory; stop external dispatch when enabled |

These are separate from the Gemini limits above and from provider-side allowances. Reaching any applicable cap must stop new calls. Before using these proposals, confirm Matrix quota units, renewal periods, per-request origin/destination restrictions and whether provider accounting counts requests, matrix elements or another unit. Keep the existing anonymous-session and abuse-protection requirements; these proposals do not remove them.

### Deferred live integration and enforcement checks

Defer remaining CPCB, Gemini, OpenRouteService/HeiGIT, Open-Meteo and OpenStreetMap live integration tests to the first implementation tickets for their respective integrations. No live calls or key collection are authorised by this documentation update. Capture non-secret test results, timestamps and failure cases in those tickets; satisfy relevant data, terms and quota checks before releasing the affected capability. This schedules validation work without treating it as already passed.

- Verify the exact Gemini 3.5 Flash Lite API identifier and availability under the project's Free tier; verify structured output support and response quality for all three features.
- Check what the model's TPM metric counts, including any output/thinking-token accounting, and how to reserve worst-case usage. The proposed input-token cap alone must not be treated as a complete provider-token accounting rule.
- Test token counting, output-token caps, latency, validation failures and quota-exhaustion responses without enabling grounding, retries or paid fallback.
- Define and test rolling/fixed request windows, provider reset alignment, daily/monthly counter boundaries, anonymous-session lifetime and concurrent atomic reservations. Persist counters across restarts and verify the kill switch stops new dispatches.
- Verify actual Workers deployment, D1 access and concurrency, and bounded logging against the observability allowance once implementation is authorised. No app or database exists yet.
- Mumbai station coverage, observation semantics, Open-Meteo eligibility/forecast quality, OSM destination completeness and HeiGIT routing checks remain pending as described below.

## Decision summary

**Revised preferred Option A (strict zero billing):** Cloudflare Workers Free with static assets and D1; observed station data from CPCB's data.gov.in feed or OpenAQ where coverage and access are confirmed; Open-Meteo CAMS Global for separately labeled regional model forecasts; a small, cached OSM destination extract; Gemini Developer API on a verified free-tier project for contextual explanations. HeiGIT openrouteservice may add in-app route distance and duration **after** its account terms, current quota and India route quality are verified. Keep deterministic ranking and safe explanations when AI is unavailable. This architecture still requires live coverage tests and confirmation that Open-Meteo non-commercial terms fit the competition deployment.

**AI contingency, deferred:** If Gemini free-tier access is unavailable, assess a Free-plan-eligible Cloudflare Workers AI text model then. Do not integrate two AI providers for the submission by default. Workers AI's Free plan provides 10,000 neurons/day and rejects excess use; some models require Paid. If AI is unavailable, deterministic explanations are a transparent degraded mode but do **not** meet the GenAI success criterion. [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/); [free-model examples](https://developers.cloudflare.com/changelog/post/2026-07-28-models-require-workers-paid/); [JSON mode](https://developers.cloudflare.com/workers-ai/features/json-mode/).

Do not select Google Maps Platform Air Quality, Places, Routes, or Geocoding as the default: Google says Maps Platform requires a billing account and API key, and the Air Quality API requires enabled billing even where a monthly free usage cap applies. Daily quota is a useful secondary control, not a zero-charge guarantee. [Maps FAQ](https://developers.google.com/maps/faq); [Air Quality billing](https://developers.google.com/maps/documentation/air-quality/usage-and-billing); [pricing](https://developers.google.com/maps/billing-and-pricing/pricing).

## Provider findings

| Need | Candidate | Verified facts | Consequence / unresolved issue |
|---|---|---|---|
| Indian observations | [CPCB resource on data.gov.in](https://data.gov.in/resource/real-time-air-quality-index-various-locations) | CPCB is the listed source; resource is hourly and warns that live field-instrument readings can contain abnormal values. | Best source for Indian AQI if API access, station coordinates, update cadence, attribution, and reliable coverage are validated with sample calls. Do not label a station reading as the user's exact local AQI. API quota and current key procedure remain unverified. |
| Global station observations | [OpenAQ API](https://docs.openaq.org/) | [Free API key limits](https://docs.openaq.org/using-the-api/rate-limits) are 60 requests/minute and 2,000/hour, with attribution required. | Useful alternate station source; inspect India station recency and pollutant coverage. A concentration measurement is not automatically an Indian AQI; conversion requires an official, complete calculation method and pollutant data. |
| Forecast | [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api) | Global CAMS model covers India at about 0.4° (~45 km), with three-hourly model resolution; API exposes forecast arrays and US/European AQI indices. | Label as **regional model forecast**, not a measured station AQI or Indian AQI. API's hourly output must not imply hourly independent model resolution. Test local usefulness in target cities. |
| Forecast terms | [Open-Meteo terms](https://open-meteo.com/en/terms), [pricing](https://open-meteo.com/en/pricing) | Free endpoint is non-commercial, no API key, CC BY 4.0 attribution, below 10,000 calls/day, 5,000/hour, 600/minute; no SLA. | Commercial-use interpretation for a public competition app needs confirmation. Set app caps much lower and cache by coarse area/time. No automatic paid endpoint fallback. |
| Google air data | [Google Air Quality API](https://developers.google.com/maps/documentation/air-quality/usage-and-billing) | Pay-as-you-go, billing-enabled project and API key required; quotas are configurable. | Exclude under current no-billing rule even if a free usage cap is advertised. |
| Destinations | [OpenStreetMap data](https://www.openstreetmap.org/copyright), [Overpass](https://wiki.openstreetmap.org/wiki/OSM_Server_Side_Script) | OSM data requires attribution/ODbL compliance. Public Overpass servers are shared, may overload, and have instance-specific policies. Main listed server asks regularly running apps to stay far below one-off limits. | Prefer a small cached city extract/curated places over a live query for every user. Check license obligations and extract size. POI hours may be missing or stale; never infer hours. |
| Manual location | [Nominatim public policy](https://operations.osmfoundation.org/policies/nominatim/) | Absolute maximum 1 request/second for the entire app; identified User-Agent/Referer, attribution, caching; autocomplete and systematic queries prohibited. | Use only deliberate manual searches with a global cap and cache, or choose a compliant alternative. Browser geolocation requires user permission. |
| Navigation | [Google Maps URLs](https://developers.google.com/maps/documentation/urls/get-started) | Maps URLs can open external directions without a Maps API key. | Link out for walking/transit navigation. No route travel time is returned to SmogShift; display “see travel time in Maps” unless another verified source exists. Straight-line distance may be computed deterministically and labeled as such. |
| Places/routes from Google | [Maps Platform FAQ](https://developers.google.com/maps/faq) | Maps Platform API products require billing account and key. | Exclude from zero-billing architecture. Opening Maps through a URL is a different feature. |
| GenAI | [Gemini API pricing](https://ai.google.dev/gemini-api/docs/pricing), [rate limits](https://ai.google.dev/gemini-api/docs/rate-limits) | Some models have a free tier; availability varies by model/project. Free-tier content may be used to improve Google products. | Choose an explicitly free model only after checking its current price table and AI Studio project RPM/TPM/RPD limits. Do not hard-code an assumed 2026 allowance. Avoid sending sensitive personal details. |
| Alternate GenAI | [Workers AI pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/), [JSON mode](https://developers.cloudflare.com/workers-ai/features/json-mode/) | Workers Free includes 10,000 neurons/day and excess calls fail; JSON-schema output is supported. [Some models require Paid](https://developers.cloudflare.com/changelog/post/2026-07-28-models-require-workers-paid/). | No payment method requirement is stated for Workers Free; confirm account signup and chosen model in the live dashboard. Reserve estimated worst-case neurons internally; validate outputs. Free capacity and model quality need live tests. |
| Hosting | [Cloudflare Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [static assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) | Workers Free: 100,000 requests/day, 10 ms CPU/invocation, 50 external subrequests/invocation. Static asset requests are free and unlimited. | Feasible for a small static UI plus thin API, subject to real CPU tests. Configure fail-closed behavior for API routes so limit exhaustion cannot bypass controls. |
| Persistent counters/cache | [Cloudflare D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/), [enforcement](https://developers.cloudflare.com/changelog/post/2026-09-01-d1-free-tier-limit-enforcement/) | Free D1: 5 million rows read/day, 100,000 rows written/day, 5 GB storage; over-limit queries fail until reset. | Good persistent store, but atomic counter reservation and concurrent request behavior need a design/test. Store only necessary pseudonymous identifiers and bounded cache. KV's free write allowance and eventual consistency make it less suitable as the sole enforcement counter. |
| Static-only alternative | [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) | Free for public repos; static hosting with soft bandwidth/build limits. | Can host UI, but cannot safely hold Gemini key or enforce global persistent API caps alone. Needs separate backend. |

## Cost and data architecture

### Service selection checklist

| Service | Published free allowance / payment method | Hard stop and charge risk | Setup and fallback |
|---|---|---|---|
| CPCB via data.gov.in | Owner registered and generated a personal key; sample request returned HTTP 200 JSON. Quota/payment requirements remain unverified. | No provider hard quota verified; Mumbai-filtered request unsuccessful | Validate Mumbai filtering, coverage, freshness, fields, aggregate AQI and terms in the first integration ticket; consider OpenAQ only if a demonstrated gap requires it. |
| OpenAQ | 60 requests/minute and 2,000/hour per free API key per [rate-limit docs](https://docs.openaq.org/using-the-api/rate-limits); payment-method requirement **not verified** | Key-scoped throttling; no paid overage verified | Obtain a free key only after approval; fall back to CPCB or unavailable. |
| Open-Meteo Free | No key, signup, or card; non-commercial, under 10,000/day, 5,000/hour, 600/minute per [terms](https://open-meteo.com/en/terms) | Public endpoint throttles/blocks abuse; no automatic paid upgrade. Terms and model accuracy are primary risks | Add attribution and cache; if unavailable, do not offer a forecast window. |
| OSM data / public Overpass | OSM data is free with attribution and ODbL obligations; shared Overpass service has no guaranteed app quota or SLA | Public service may reject requests; no paid overage on public service | Prepare a small cached extract and verify license obligations; use curated entries if necessary. |
| Google Maps URLs | Keyless, no Maps API billing account for [URL handoff](https://developers.google.com/maps/documentation/urls/get-started) | No app-side route data or metered API call | Generate encoded directions links; show travel time in Maps. |
| Gemini Developer API Free | SmogShift Free tier and dashboard RPM/TPM/RPD are owner-verified in the account update above; paid billing is disabled. See [provider rate-limit documentation](https://ai.google.dev/gemini-api/docs/rate-limits) for general context. | Free-tier limits reject requests, but a project upgraded to Paid can incur charges | Prefer Gemini 3.5 Flash Lite subject to exact identifier, model eligibility and live tests. Grounding is prohibited; Workers AI remains deferred unless Gemini Free is unavailable. |
| Workers AI Free | 10,000 neurons/day, no paid overage on Free per [pricing](https://developers.cloudflare.com/workers-ai/platform/pricing/); Free-plan account signup/card requirement **not independently verified** | Rejects excess; avoid models explicitly marked Paid | Bind one verified Free-plan model; if unavailable, show degraded deterministic explanation. |
| Workers Free + D1 Free | 100,000 Worker requests/day; D1 5 million rows read/day, 100,000 written/day, 5 GB storage per [Workers limits](https://developers.cloudflare.com/workers/platform/limits/) and [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) | Free limits stop work instead of metered overage; account signup/card requirement **not independently verified** | Use free-plan account, secrets, fail-closed API routes and D1 atomic counters; static UI remains readable if API is exhausted. |
| Google Air Quality / Places / Routes APIs | SKU-dependent free monthly usage, but Maps billing account and key are [required](https://developers.google.com/maps/faq) | Configurable daily quota is not a guaranteed zero-charge boundary; paid overage possible | Exclude; use observed stations, modeled forecast, OSM places and keyless Maps URLs. |

## Targeted routing and Google billing addendum (28 November 2026)

### HeiGIT openrouteservice for travel estimates

The current [HeiGIT API landing page](https://api.heigit.org/) says account signup supplies a **free Standard API key**. Its [Directions](https://giscience.github.io/openrouteservice/api-reference/endpoints/directions/requests-and-return-types) and [Matrix](https://giscience.github.io/openrouteservice/api-reference/endpoints/matrix/) documentation supports profile-based route distance and duration; walking and driving estimates could fill the in-app travel-time gap without building navigation. A matrix can compare one origin with several destinations, subject to [hosted restrictions](https://giscience.github.io/openrouteservice/hosted-api-restrictions). Use the current `api.heigit.org` endpoint: HeiGIT [deprecated the old API URL](https://ask.openrouteservice.org/t/deprecating-api-openrouteservice-org-in-favour-of-api-heigit-org/7912/). Label returned durations as route estimates, with mode, source and retrieval time; driving estimates have no verified live-traffic basis.

The [old plans page](https://staging.openrouteservice.org/plans/) lists Standard at €0 with Directions 2,000/day and 40/minute, Matrix 500/day and 40/minute. **These historical/staging renewal periods are not verified current account periods.** The owner has now generated a Basic key without purchasing an upgrade and verified displayed total quotas of 2,000 for Directions V2 and 500 for Matrix V2, each at 40 requests/minute. See the account update above. Current renewal periods, terms, exact route-result attribution/license wording, India route completeness and walking-path quality remain unverified and are deferred to the first integration ticket. Even with valid routes, a station measurement applies to its station, not automatically to the route or a nearby park. Without multiple current, spatially distinct observations or a suitably resolved model, ranking destinations by different local AQI is unsupported.

HeiGIT's [migration announcement](https://ask.openrouteservice.org/t/deprecating-api-openrouteservice-org-in-favour-of-api-heigit-org/7912/) maps directions to `https://api.heigit.org/openrouteservice/v2/directions/{profile}`. Its [matrix documentation](https://giscience.github.io/openrouteservice/api-reference/endpoints/matrix/) describes the matching matrix operation. The exact hosted matrix URL and supported walking/driving profile names should be checked in the live API reference before coding. The older [terms page](https://staging.openrouteservice.org/terms-of-service/) specifies attribution to openrouteservice/HeiGIT and OSM; verify the current [HeiGIT terms](https://account.heigit.org/info/tos) before display or reuse.

### Can stations distinguish nearby parks?

CPCB and OpenAQ observations are tied to fixed monitoring stations and observation times, not arbitrary destination coordinates. A nearby park and the user's location may share the same nearest station; assigning the same reading to both gives **no evidence of a park-level air-quality difference**. Different nearest stations do not automatically establish a useful comparison either: distance to each station, sampling time, pollutants, measurement quality, local emissions and unmeasured conditions between station and destination all matter. The CPCB [resource](https://data.gov.in/resource/real-time-air-quality-index-various-locations) warns about abnormal live readings; OpenAQ [location documentation](https://docs.openaq.org/resources/locations) describes station-linked data. Launch-city station density and freshness require live checks. The Open-Meteo [global CAMS model](https://open-meteo.com/en/docs/air-quality-api) is about 45 km spatial resolution and cannot justify different AQI scores for nearby parks. For the MVP, rank nearby destinations by accessibility, route effort, suitability and available hours, while showing regional/station air quality as shared context. Only display a destination-specific air quality comparison when independent evidence supports that spatial claim.

### Google Places and Air Quality billing

[Nearby Search (New)](https://developers.google.com/maps/documentation/places/web-service/nearby-search) requires a field mask. Display name and location trigger Nearby Search **Pro**; `currentOpeningHours` or `regularOpeningHours` triggers **Enterprise**; `routingSummaries` triggers **Enterprise + Atmosphere**. Google’s [routing summary guide](https://developers.google.com/maps/documentation/places/web-service/sar-overview) describes estimated distance and duration per returned place when available. A single desired planner response can therefore land in the highest Places tier. Its [Places policies](https://developers.google.com/maps/documentation/places/web-service/policies) also restrict storage, caching, and prefetching, so the proposed cached OSM extract is not interchangeable with cached Google Places results.

Google's [Air Quality SKU details](https://developers.google.com/maps/billing-and-pricing/sku-details/environment) identify **Air Quality Usage**, SKU `90A9-B3FA-4A12` globally and `03A0-8EE9-1B37` for India; successful current-conditions, heatmap, history-page, and forecast-page requests trigger it. The [global price list](https://developers.google.com/maps/billing-and-pricing/pricing) states 10,000 monthly free events for that SKU, versus 70,000 on the [India list](https://developers.google.com/maps/billing-and-pricing/pricing-india). Nearby Search (New) Pro/Enterprise/Enterprise + Atmosphere caps are respectively 5,000/1,000/1,000 globally and 35,000/7,000/7,000 for India-priced accounts. **India pricing is an account billing classification, not a promise that calls for Indian coordinates receive India caps.** Confirm actual billing classification before any estimates. Google aggregates monthly service usage across projects linked to a billing account for pricing tiers; do not assume a new project starts with an isolated free pool.

For the combined planner response, `routingSummaries` triggers **Nearby Search Enterprise + Atmosphere** (`F20E-7034-0EF7` global; `1DC0-87A6-65E7` India). Opening hours alone trigger Nearby Search Enterprise (`772E-9975-BE34` global; `B049-A814-B2A8` India). Names and locations without those fields trigger Nearby Search Pro (`99F9-A108-83A6` global; `33DE-5C83-8354` India). These IDs and caps appear in Google's [global](https://developers.google.com/maps/billing-and-pricing/pricing) and [India](https://developers.google.com/maps/billing-and-pricing/pricing-india) price lists. Google says [Air Quality](https://developers.google.com/maps/documentation/air-quality) offers a 500 m grid in covered countries, but Indian city coverage, local index availability and whether nearby results differ meaningfully require live tests. Treat these as modeled location data, not park sensor measurements.

The [Air Quality usage and billing page](https://developers.google.com/maps/documentation/air-quality/usage-and-billing) requires enabled project billing and an API key or OAuth token. Google [recommends daily SKU-aligned quotas](https://developers.google.com/maps/billing-and-pricing/manage-costs) to stay below free monthly caps, but explains that budgets only alert and that billable units can differ from request counts. A billed project with a valid payment method can therefore accrue charges through quota configuration error, retries, shared-account usage, or a wrong SKU assumption. Strict app-side per-user/global daily/monthly reservations and a kill switch remain necessary; billing alerts alone do not satisfy the project's zero-cost guardrail.

### Option A / Option B recommendation

| Option | Product fit | Cost boundary and deadline implication |
|---|---|---|
| **A: no billing enabled** — observed station data, separately labeled CAMS forecast, OSM places, Gemini Free, Workers/D1 Free; conditionally HeiGIT routes | All three features can work, but place-specific AQI and in-app travel time are only shown when independently verified. Opening hours may be missing. | Best match to current financial authorization and the 29 November deadline. Verify Gemini Free and HeiGIT account/limits; omit unverified route times. Implement hard server-side caps and degraded states. |
| **B: Google Maps billing enabled, targeted zero spend** — Google Air Quality and Places with hours/routing summaries | More complete planner fields are possible, subject to Google data coverage and policies. | Requires explicit billing approval and account setup. Free caps are per SKU and billing classification, while Places fields can invoke expensive tiers. Multiple provider-specific quotas, storage restrictions, and cross-project aggregation add substantial last-day setup and testing risk. No zero-charge guarantee from alerts or request limits alone. |

**Recommend Option A for submission.** Option B is a separate major architecture and financial decision; do not enable it under the current instructions. For Option A, test HeiGIT only if signup and live quota review can be completed promptly without billing, then use it for walking/driving estimates behind the same persistent caps. Otherwise hand off to Maps for travel time. Keep the planner useful through honest station context, forecast windows, nearby destinations and explicit unknowns; do not imply that selecting among nearby places changes the user's measured AQI.

HeiGIT openrouteservice is a plausible no-charge route-time source, subject to the account, terms, quota, and India coverage checks below. Until those checks pass, the product brief's in-app travel-time display remains unresolved; show the estimate inside Google Maps after handoff rather than inventing it.

1. Put **all** metered and keyed calls behind the server. No secret in the frontend. Bind approved providers and model IDs in server configuration; expose one external API kill switch.
2. Before each upstream attempt, atomically reserve against per-user, global daily, and global monthly limits in persistent storage. Also reserve for retries and any separately billable tool/grounding calls. Fail closed when storage or reservation fails. Fixed low app caps should be below provider free limits, with headroom for dashboard discrepancy and time-zone reset differences.
3. Cache provider responses by location grid or station and freshness window. Preserve provider, observation/model time, retrieval time, units, and station/model resolution. Reject malformed, stale, impossible, or incomplete values; return an explicit unavailable state.
4. Compute only deterministic facts locally: straight-line distance with label, ranking under stated criteria, validation, and safe action templates. Give Gemini a constrained structured input; validate its structured output and refuse unsupported numerical, health, opening-hours, or route claims.
5. Show current station observations and CAMS forecasts in separate UI sections. A “better time” comparison is only within the same model/metric and is relative, never an assurance of safe exposure. Indoor advice is based on outdoor data and user selections; no claim of measured indoor AQI.
6. Use an external Maps link for directions. If place opening hours or travel duration are not verified, omit the number and say where users can check it.

## Decision matrix

| Option | No billing needed | Meets observed + forecast data goal | Coverage / accuracy risk | Operational risk | Recommendation |
|---|---|---|---|---|---|
| CPCB/OpenAQ + Open-Meteo + OSM cached extract + Gemini free + Workers/D1 Free | Potentially, after terms/account checks | Yes, where station data exists | High for sparse stations and coarse CAMS forecasts | Medium: shared services, free-tier ceilings, AI quota changes | Preferred candidate for MVP |
| Same zero-billing stack with HeiGIT openrouteservice route estimates | Basic key generated without upgrade; displayed totals/rates owner-reported, renewal periods/terms pending | Yes, where observations exist; adds estimated walking/driving time | Station spatial differences and Mumbai route quality untested | Medium: endpoint, quota accounting and live API validation | Approved conditional Matrix approach; omit times if live checks fail |
| Same stack with Free-plan Workers AI replacing Gemini | Yes, if selected model is Free-eligible | Yes, subject to model-quality tests | Same data risks | Shared daily neuron cap and model availability | Defer unless Gemini Free is unavailable |
| Same stack, deterministic explanation when all AI is unavailable | Yes | Data portion yes; GenAI temporarily absent | Same | Lower | Runtime degraded mode only |
| Google Air Quality + Places with opening hours/routing summaries + Gemini + hosting | No: Maps billing required | Potentially, subject to actual coverage | Place/AQI coverage and spatial resolution still need validation | Monetary exposure; Pro/Enterprise/Atmosphere SKU accounting and storage restrictions | Option B only after explicit billing approval; not recommended for deadline |
| Static-only UI + browser-to-provider calls | Sometimes | Unreliable | Key leakage and uncontrolled provider use | High | Reject for production MVP |

## Validation scheduled for the first implementation tickets

The CPCB, Gemini, OpenRouteService/HeiGIT, Open-Meteo and OpenStreetMap checks below are deferred to the first relevant implementation tickets. They gate reliance on the affected provider capabilities, rather than requiring further live research during documentation setup. No tickets or application code are created by this update.

- Validate the unsuccessful CPCB Mumbai filter using the owner's registered access, without recording secrets. Inspect Mumbai station count, timestamps, pollutants, completeness, aggregate AQI availability, terms and quota. The successful public sample does not settle these checks. Evaluate OpenAQ only if CPCB leaves a demonstrated requirement unmet.
- Verify Open-Meteo non-commercial eligibility for the public challenge deployment, its attribution wording, and the model output for launch cities.
- Gemini project Free-tier status and the four dashboard model quotas are now owner-verified in the account update above. Verify the preferred model's exact API identifier, model-specific free eligibility, structured outputs and live quality; finalise and test the proposed application caps.
- Only if Gemini Free is unavailable, verify Workers AI account can remain on Free, selected model is Free-eligible, its neuron usage for bounded inputs/outputs, structured-output quality, and latency on all three features.
- Validate the current HeiGIT supported endpoint and profiles, terms, quota renewal periods and units, attribution/license requirements, and Mumbai walking/driving route quality. Basic key creation without an upgrade and displayed total/rate quotas are now owner-reported; prefer Matrix V2 with the proposed application limits above.
- If considering Option B, verify Google billing-account country, active SKU free caps, per-API quota settings, shared billing-account usage, route-summary field mask and permitted data handling. Obtain explicit billing approval first.
- Check the chosen OSM extract's completeness and ODbL obligations. Test hours; missing tags must remain missing. A live Overpass or public Nominatim dependency needs explicit, provider-compliant app-wide throttling.
- Cloudflare Workers/D1 Free dashboard allowances are now owner-verified above. Validate D1 atomic reservation design and deployment behavior when implementation is authorised; no application or database has been created. The owner has separately created the SmogShift Gemini project and key, with paid billing disabled.

## Approval questions for architecture review

Historical review questions: the strict-zero-billing architecture, conditional integrations and evidence-limited comparisons were subsequently approved in MVP_DECISIONS.md and design/FEATURE_JOURNEYS.md. These questions do not reopen those decisions. Account facts above supersede earlier requests to verify account creation/displayed quotas; live capability and terms checks remain scheduled for integration tickets. Option B remains unauthorised.

1. Approve Workers Free + D1 as the deployment and persistent-limit stack, subject to account and concurrency verification?
2. Approve observed station readings plus **separately labeled** coarse CAMS model forecasts, with no citywide AQI claim where station data is absent?
3. Approve OSM cached/curated destinations and Maps URL handoff, with travel time and opening hours shown only when independently verified?
4. Is the public competition entry eligible under Open-Meteo's non-commercial free terms? If not, approve a different verified free forecast source or reduce the feature scope rather than use paid access.
5. Approve Gemini free tier for non-sensitive contextual text after checking the project's live quota and data-use terms?
6. If Gemini Free is unavailable, should Free-plan Workers AI be assessed as a replacement? No second AI integration is recommended by default.
7. Approve the conditional HeiGIT route estimate integration only after current account, quota, terms and India route checks pass?
8. Does the Outdoor Planner require destination-specific AQI differences despite the evidence limits of fixed stations and coarse regional forecasts? If so, which validated source and spatial standard should govern that claim?
9. Is Option B's billing-enabled Google stack acceptable despite residual charge risk and last-day complexity? Explicit approval is required before any billing action.

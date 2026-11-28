# Environmental source validation — 28 November 2026

## Free source and bounded live check

[Open-Meteo terms](https://open-meteo.com/en/terms) permit non-commercial Free use below 10,000 calls/day, 5,000/hour and 600/minute. The educational prototype currently has no advertising, subscriptions or commercial offering; treating this local challenge research as non-commercial is an implementation inference from those examples, not a provider endorsement of future promotional/commercial use. Reassess if its purpose changes. No account, key, billing or paid endpoint is needed. [Licensing](https://open-meteo.com/en/licence) requires attribution.

The server requests a single checked map anchor, one PM2.5 variable and 25 forecast hours from the fixed public host. Application budgets are global 2/minute, 30/UTC day, 300/UTC month, session 2/minute, 5/day, 20/month, with the shared IP throttle. No parallel provider fan-out, retry or fallback. These conservative ceilings are far below the published source limits. A single live validation is authorised by the implementation request only after those reservations pass; its D1 state persists under ignored `.wrangler/forecast-validation`, and its kill switch is restored off in finally.

## Meaning and uncertainty

The [Air Quality API](https://open-meteo.com/en/docs/air-quality-api) documents the global atmospheric-composition model at approximately 45 km and three-hour native resolution, updated every 12 hours. Mumbai uses the explicitly requested `cams_global` domain. PM2.5 is an instantaneous modeled concentration in µg/m³. The API's hourly output is not a verified hourly measurement or three-hour average. Native timing alignment is not yet verified, so comparative-window generation remains disabled. No Indian AQI category, park-level difference or indoor estimate is computed.

Responses retain retrieval time, sample validity, returned grid center, locality context, missing samples, model/source attribution and a planning limitation. Fresh permitted public evidence caches for at most three hours; after that, up to 24-hour-old evidence may be displayed as stale when dispatch fails or is disabled. Cache keys include provider and checked locality. Cleanup expires public evidence after 24 hours. No personal drafts or precise user coordinates are stored.

## Station observation outcome

CPCB is disabled: no existing CPCB key is installed locally, and Mumbai filtering, source quota, units, averaging periods and index semantics remain unverified. A missing pollutant average is never zero and a pollutant concentration is never relabeled aggregate AQI. No new key/account or alternate observation provider is provisioned. The prior sample HTTP success does not prove Mumbai data. Station observations remain explicitly unavailable until credential and semantic validation pass.

## Reproduction

Run `node scripts/validate-forecast.ts --live` only for an intentional additional guarded request within the recorded budget; the script never retries. It saves non-secret evidence under `.scratch/smogshift-mvp/evidence/forecast-validation.json`. This is a local Worker HTTP/D1 validation, not a deployed browser or production-allowance claim.

## Actual result

The one reserved live check returned HTTP 200 at 2026-11-28T12:02:10.501Z (17:32 IST). Source retrieval: 2026-11-28T12:02:10.463Z. It returned 25 hourly samples from 2026-11-28T12:00Z through 2026-11-29T12:00Z, grid center 19.099998,72.8; initial modeled PM2.5 was 61.7 µg/m³. This is a regional estimate, not a station observation or Indian AQI. Full non-secret normalized evidence is committed. The isolated validation DB kill switch was restored off. Two Worker/D1 tests verify normalization, cache isolation/fresh/stale/expired states, invalid input, units, negative/missing values, timestamps, oversized response and retained quota/no retry after failures.

Hardening: returned grid centers over 80 km from the checked area anchor are conservatively rejected as spatial mismatches. This is an ingestion guard, not a claim of 80 km source resolution or a health boundary. Its Worker fixture failed before implementation and passes afterward.

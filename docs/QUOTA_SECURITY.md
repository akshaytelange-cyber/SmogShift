# Persistent request security

Validated locally on 28 November 2026. The validated keyless Open-Meteo adapter is installed behind both disabled dispatch gates. Gemini, CPCB and Matrix remain unregistered. Provider installation requires completed validation tickets and server-owned unit accounting. Test providers exist only in automated tests.

POST `/api/session` creates an opaque HMAC-SHA256 signed cookie, expiring after 24 hours, with Secure, HttpOnly, SameSite=Strict and host-only Path=/. POST `/api/reset` retains the existing signed identity and expiry so resetting device preferences cannot reset budgets. Browser reset must clear its own preferences/drafts. Missing or tampered submit cookies are rejected. Writes require an exact Origin match and reject cross-site fetch metadata. Use localhost during development; deployed sessions require HTTPS.

Every installed provider supplies input validation, conservative billable units and caps through `src/server/gateway.ts`. Client input cannot select a model, host, quota pool, unit count or budget. Bodies are streamed with an 8,192-byte UTF-8 limit. Public responses distinguish invalid input (400), size (413), invalid session (401), forbidden origin (403), duplicate submission (409), limited (429) and unavailable (503). Errors never return provider/database exceptions or log input.

One guarded SQLite INSERT checks all configured counters and the persisted kill switch before inserting a complete immutable reservation. Charges are stored as bounded events instead of incrementing separate counter rows; sums implement rolling windows without fixed-minute bursts. All-or-none insertion is the accepted atomic-operation equivalent in ADR-0003. D1 serializes writes; no client-side read-then-increment race exists. Deduplication is scoped to session/action/submission ID. Requests to multiple actions sharing a provider pool share global/session budgets. New session cookies cannot evade global or secondary IP caps.

Minute/hour periods roll; day/month periods use UTC, inclusive of midnight. Each billed unit requires explicit global and session minute/day/month caps; an optional hour cap supports Gemini's proposed session throttle. Unknown or incomplete accounting disables dispatch. Inputs, outputs, thinking tokens, Matrix elements and any separate counting request must be included by the relevant validated provider adapter. This gateway grants no free retries or refunds. Failed, timed-out or ambiguous attempts remain charged. A database failure or lost commit acknowledgement never dispatches a new attempt.

The IP throttle allows at most ten successfully reserved submissions per rolling minute across actions. It uses only Cloudflare's trusted connecting-IP header (a shared conservative bucket when missing), keyed HMAC pseudonyms and no raw IP storage. Invalid inputs do not dispatch. Pseudonyms are nulled after the minute on the next request or hourly cleanup. Reservations and deduplication remain through the end of the UTC month plus 48 hours; hourly scheduled cleanup and request cleanup expire them. No descriptions, coordinates, drafts or provider responses are persisted in quota storage. Hourly scheduling is local configuration only until authorised deployment.

## Disabled provider ceilings

These are approved application ceilings, **not verified provider allowances or enablement**. Effective caps must be reduced to account headroom and include verified provider-aligned windows before installing an adapter. There is no environment-controlled way to install an arbitrary provider.

| Provider | Global rolling minute | Global UTC day/month | Session hour/day/month | Additional units |
| --- | --- | --- | --- | --- |
| Gemini | 5 requests; 25,000 input tokens | 100 / 1,000 requests | 5 / 10 / 50 requests | Output at most 2,048 tokens; verified bounded output/thinking accounting and token caps for all windows required before enablement |
| Matrix | 5 requests | 50 / 500 requests | at most 5 / 5 / 20 requests | One origin, at most five destinations; request/element charging and actual renewal periods unverified, so disabled |
| Other enabled source (none currently) | at most 2 requests | 30 / 300 requests | at most 5 / 5 / 20 requests | Verified per-provider units and tighter headroom required |

## Operator stop and verification

Dispatch requires **both** `EXTERNAL_API_ENABLED=true` and D1 `app_settings.external_api_enabled=true`, plus a registered validated provider. Both default off. To stop local dispatch:

```powershell
npx wrangler d1 execute smogshift-local --local --command "UPDATE app_settings SET value='false' WHERE key='external_api_enabled'"
```

Do not use remote commands before deployment approval. The gateway rechecks D1 immediately before outbound dispatch. Activating the switch prevents new authorisations and stops reserved work once observed; already authorised/in-flight attempts remain counted. Turning it back on never clears counters. There is no public switch or quota-administration endpoint.

Actual local D1 tests cover concurrent session/global ceilings, multi-unit rollback, deduplication, UTC boundaries, reset, cookie tampering/expiry, cross-origin requests, size, cross-midnight IP throttling, runtime restart, lost commit acknowledgement, store failure and kill-switch activation between reservation and dispatch. Fixtures alone establish no live provider allowance or production D1 concurrency claim. Deployed confirmation remains Ticket 13.

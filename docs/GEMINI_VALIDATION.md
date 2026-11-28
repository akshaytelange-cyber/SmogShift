# Gemini checkpoint — 28 November 2026

Ticket 03 is incomplete. No project Gemini credential is installed in ignored `.dev.vars`. No live request, model latency, usage or feature-quality example is claimed. Missing credentials do not establish a Gemini outage and do not justify enabling an alternate AI provider.

Official [model documentation](https://ai.google.dev/gemini-api/docs/models/gemini-3.5-flash-lite) confirms the exact identifier `gemini-3.5-flash-lite` and structured-output support. The [model's Standard price table](https://ai.google.dev/gemini-api/docs/pricing#gemini-3.5-flash-lite) lists Free input and output, including thinking. This corroborates the owner-reported Free project; it does not inspect the current private account.

The [rate-limit documentation](https://ai.google.dev/gemini-api/docs/rate-limits) scopes limits to projects, with input TPM and Pacific-midnight request resets. Proposed UTC budgets alone therefore do not settle provider-aligned enforcement. Before enablement add a rolling 24-hour ceiling or Pacific reset rule no greater than verified account headroom. Keep all models in a single shared pool.

The [token guide](https://ai.google.dev/gemini-api/docs/tokens) describes a counting API and response usage. Its approximate characters/token ratio is **not a proven upper bound**. Do not implement text.length/4 as a financial control. Reserve any counting request too, and verify output/thinking bounds using [thinking configuration](https://ai.google.dev/gemini-api/docs/thinking) and model-specific live evidence. The [REST generation contract](https://ai.google.dev/api/generate-content) and [JSON-schema guide](https://ai.google.dev/gemini-api/docs/structured-output) are available for the server-only adapter.

Next independent implementation is a disabled shared adapter with strict plain-text/schema/action-ID validation through the Worker seam. Live completion still needs a securely supplied existing key, verified token accounting, one quota-reserved request, private latency/usage evidence and the three feature consumers. Search, Maps grounding, caching tools, automatic retries, model substitution and paid services remain prohibited. Keep `EXTERNAL_API_ENABLED=false` while entering the key locally; no key is needed in chat.

## Offline adapter checkpoint

The disabled shared adapter is implemented in src/server/gemini.ts. Server consumers must validate inputs and provide reviewed action IDs plus minimal context. Community, Home and Outdoor schema variants share the same pool and validation. Request generation omits tools/grounding, uses one candidate, structured JSON and at most 2,048 output tokens with minimal thinking. Key material is an auth header on a fixed allowlisted host, never a URL or frontend value. Redirects are manual and non-success is rejected.

Actual local D1/Worker fixtures cover Unicode input limits, bounded request/input/output units, invalid action IDs, unsupported numbers, unsafe guarantees, markup/prompt-injection output, refusal, truncation, malformed/oversized bodies, timeout and excess reported usage. No error or raw model response is logged or returned. The text filter is conservative supplemental validation, not a proof of semantic safety; feature-specific reviewed facts/actions and live adversarial quality checks remain required.

No production route registers this adapter. It requires separately evidenced accounting marked verified; fixture token bounds are not deployable limits. Minimal thinking is not treated as zero thinking or a numeric bound. Exact full-request input and output/thinking upper bounds, provider reset rules and the current Free account must be verified before any real call. No approximate tokenizer, unreserved counting call or key-only auto-enable path is used. Ticket 03 remains incomplete for live evidence; 05/10/11 remain blocked.

## Credential resumption checkpoint

28 November: owner-installed Gemini/CPCB/HeiGIT credentials and new signing secret verified present without displaying values. .dev.vars is Git-ignored and untracked; no configured secret matches tracked files. Official model documentation rechecked; exact gemini-3.5-flash-lite configured locally, while EXTERNAL_API_ENABLED remains false. Earlier missing-credential statements are superseded. Live token accounting, quota-reserved inference, station and Matrix validation remain incomplete; no external keyed request performed at this checkpoint. Resume Ticket 03 accounting first, then 05 and independent observation/routing work.

## Rolling provider-day protection

Added optional persistent rollingDay caps to the shared gateway so provider daily headroom can be protected across UTC/Pacific reset boundaries without guessing provider midnight. Actual-D1 Worker regression failed before implementation and passes after it; typecheck/lint pass. No live provider gate was enabled.

Accounting research: https://discuss.ai.google.dev/t/gemini-3-5-flash-lite-counttokens-pricing-quota-schema-coverage-and-thinking-cap/189068 includes provider support clarification about schema counting and combined output bounds, but the exact countTokens-to-inference/TPM upper-bound follow-up remains unanswered. Do not certify that relation from a single observed sample or substitute characters/4. A separately reserved counting path and defensible full-input bound still need implementation/validation before live inference. Ticket 03 remains incomplete; no inference attempted.

# 03: Validate a guarded Gemini Free structured response

Status: ready-for-agent
Implementation: credentials present and model configured; guarded live accounting validation pending
Priority: P0
Blocked by: 02
Approval: owner approved backlog, dependencies and autonomous implementation on 28 November 2026

## What to build

Prove a real Free inference path before any feature relies on GenAI.

## Scope and deliverables

Verify exact API identifier for the preferred display model, free eligibility, structured output support and accounting. Implement a shared server-only model adapter using the quota gateway and allowlisted configuration. Exercise one bounded response through the UI/server boundary, with validated plain text and explicit failure status. Establish minimal schemas for the three feature consumers.

## Specification requirements

Provider validation, GenAI/safety and quotas. A10–A12, A14–A16. API_RESEARCH owner-reported Gemini allowances. Primary source is the SmogShift MVP implementation specification. Confirmed requirements remain binding. Proposed defaults are reversible and provider capabilities require live evidence.

## Acceptance criteria

- [ ] A protected live request returns a validated structured result and non-secret evidence of exact model, date, Free eligibility and units. API key and payloads do not appear in client assets/logs.
- [ ] Requests reserve and count usage before dispatch. Maximum output is 2,048 tokens or a lower validated bound. Input accounting and provider TPM semantics are documented.
- [ ] Malformed, refused, truncated, adversarial or invalid-ID responses fail validation and produce a labeled failure/fallback without automatic retries.
- [ ] Search/Maps grounding and all paid tools are absent. No model switch can bypass shared limits.
- [ ] If Gemini Free fails, report the concrete failure and assess the approved deferred free replacement only then. A generic template cannot close the live-inference criterion.

## Required tests

Automated schema/ID/length validation, prompt-injection fixtures and transport failures. Manual one quota-reserved live inference, structured-output capability, latency and usage evidence review.

## Dependencies and blockers

Complete the listed blocking tickets first. A validation ticket may complete with a documented capability-disabled result and the approved fallback, except where the specification requires actual live evidence for release. Request provider enablement only with verified free terms and configured budgets. Never bypass persistent controls for live integration tests.

## Human intervention

Owner supplies the existing key through approved local secrets or platform secret entry, never chat/ticket values. Free project access may need owner intervention.

## Definition of done

Acceptance criteria and relevant automated/manual tests have recorded outcomes. Deliver an independently verifiable slice, document any capability limitations and keep the app runnable. No credentials in source, logs or evidence. Preserve the approved Companion identity and registration-free flows. Record actual provider validations separately from fixtures. Zero expenditure, no paid fallback, and no automatic retries apply. At implementation completion update tracker status and append non-secret evidence/handoff notes under Comments. Draft publication approval alone never means implementation is complete.

## Comments

Created as a reviewable draft. Implementation has not started. Blocking edges are execution dependencies, separate from the triage label.


28 November resumed investigation: 02 controls pass. Official docs confirm exact model gemini-3.5-flash-lite, structured output and Standard Free input/output (including thinking) pricing. See docs/GEMINI_VALIDATION.md for source links and provider-aligned reset/token-accounting gates. No Gemini key is installed in this project; no credential search outside it, raw request, free-tier assumption from a guessed model or provider switch was made. The owner must supply the existing key in ignored .dev.vars. Ticket remains incomplete; continue independent 06/07/08 work.

Offline continuation: shared server-only Gemini adapter added with fixed model/host, no tools, bounded structured schemas for three consumers, reviewed action-ID allowlists, plain-text/number/unsafe-output validation, bounded response parsing and usage metadata checks. Actual-D1 HTTP fixtures pass for allowed output, Unicode boundaries and ten failure/adversarial cases, with no retries. Accounting stays explicitly unverified for any real request; model minimal thinking is not assumed a hard numeric cap. No production route registers it. Private key, proven full-input/output/thinking bounds and live quality remain genuine completion blockers. See docs/GEMINI_VALIDATION.md.

Credential resumption: all required private bindings verified present and excluded from Git without value disclosure. Exact preferred model configured locally from official documentation; dispatch remains off. No live acceptance criterion newly passed.

## Rolling provider-day protection

Added optional persistent rollingDay caps to the shared gateway so provider daily headroom can be protected across UTC/Pacific reset boundaries without guessing provider midnight. Actual-D1 Worker regression failed before implementation and passes after it; typecheck/lint pass. No live provider gate was enabled.

Accounting research: https://discuss.ai.google.dev/t/gemini-3-5-flash-lite-counttokens-pricing-quota-schema-coverage-and-thinking-cap/189068 includes provider support clarification about schema counting and combined output bounds, but the exact countTokens-to-inference/TPM upper-bound follow-up remains unanswered. Do not certify that relation from a single observed sample or substitute characters/4. A separately reserved counting path and defensible full-input bound still need implementation/validation before live inference. Ticket 03 remains incomplete; no inference attempted.

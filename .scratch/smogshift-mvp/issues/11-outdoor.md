# 11: Complete Outdoor planning, ranked results and Maps handoff

Status: ready-for-agent
Implementation: partial; mandatory validation outstanding
Priority: P0
Blocked by: 03, 04, 06, 07, 08, 09
Approval: owner approved backlog, dependencies and autonomous implementation on 28 November 2026

## What to build

Help Mumbai users choose a suitable destination and supported activity window with a concise grounded explanation.

## Scope and deliverables

Deliver five activities, optional travel/time/radius preferences, deterministic filtering/ranking/window logic, three-first/five-max shortlist, integrated GenAI option explanations, prominent precautions and expandable evidence. Consume routing capability result including approved fallback. Support all missing hours, forecast, observation and routing states.

## Specification requirements

Outdoor implementation and approved journey. A03–A06, A10–A13, A16. Primary source is the SmogShift MVP implementation specification. Confirmed requirements remain binding. Proposed defaults are reversible and provider capabilities require live evidence.

## Acceptance criteria

- [x] Explicit submission with required inputs returns action-first results in the approved order. No preselected activity, no automatic request on input change and no evidence wall before actions.
- [x] Five candidates maximum are selected/ranked deterministically by suitability, usable hours and comparable effort. Reveal incurs zero upstream calls and no unsupported AQI differences appear.
- [x] Window tests cover missing/tied/incompatible intervals and known hours. Reviewed precautions lead before destinations and never promise safe exposure.
- [x] Valid Matrix capability supplies estimates. Failed routing validation is a completed dependency with documented fallback, allowing honest straight-line/unknown-time display and correct Maps destination.
- [ ] Live validated Free GenAI explains material activity/preference trade-offs and individual option fit without changing facts/ranks or inventing hours, measurements or benefits.

## Required tests

Automated full browser/Worker flow, ranking/forecast/access fixtures, no-result and partial-data matrix, provider prompt injection, expansion and Maps link checks. Manual live Mumbai plan, unsuitable-condition fixture, keyboard and mobile/desktop review.

## Dependencies and blockers

Complete the listed blocking tickets first. A validation ticket may complete with a documented capability-disabled result and the approved fallback, except where the specification requires actual live evidence for release. Request provider enablement only with verified free terms and configured budgets. Never bypass persistent controls for live integration tests.

## Human intervention

Uses existing provider secrets and source validations. If no actual environmental/place evidence supports the required journey, report the release gap.

## Definition of done

Acceptance criteria and relevant automated/manual tests have recorded outcomes. Deliver an independently verifiable slice, document any capability limitations and keep the app runnable. No credentials in source, logs or evidence. Preserve the approved Companion identity and registration-free flows. Record actual provider validations separately from fixtures. Zero expenditure, no paid fallback, and no automatic retries apply. At implementation completion update tracker status and append non-secret evidence/handoff notes under Comments. Draft publication approval alone never means implementation is complete.

## Comments

29November final owner-approved application patchcdff9ad adds reviewed qualitative selected-mode travelImpact to the existing Outdoor context/instruction only. Walking vehicle-exhaust fact and combustion/unknown-power-source qualification remain distinct from personal exposure; mobility/route suitability unknown; no switch-to-walking or numerical savings. No response/UI change. Focused counted-prompt regression first failed, now passes both modes and preserved precautions/preferences/window/ranks/Maps/schema; full52/52 plus build/typecheck/lint/UI guard/security checks pass. No provider calls or quota changes. Actual revised-prompt live output remains unverified:keep mandatory live acceptance open. Owner/Claude integrate the final master including prior robustness fix before consistent live recording; no further optional enhancement proposed.

Created as a reviewable draft. Implementation has not started. Blocking edges are execution dependencies, separate from the triage label.


Functional checkpoint: all five unselected activities, required area, optional future Mumbai interval/travel/radius, server-deterministic three-first/five-max mapped shortlist, precautions, truthful window/routing limitations, source details and Maps handoff implemented. Browser five-activity, no-result and local expansion checks pass in isolated synthetic fixture. Live material preference explanation and full browser/accessibility acceptance remain incomplete; Ticket 09 confirmed zoom evidence is also still outstanding. No release completion claimed.



28 November continuation: Branded minimal form and results refined; selected area/default preferences reused. Context-sensitive activity fixtures pass and server facts/ranks remain fixed. Actual 20:32 IST live attempt returned guidance with aiStatus=unavailable; no live GenAI success claimed. Retry only with legitimate persistent pair headroom.

Controlled handover28November: current ordinary Worker/browser input/results captured and visually reviewed desktop/mobile after compact shared UI refinements. Protected live preflight deferred without upstream dispatch because only one rolling-day request remains; accepted live option/preference explanation still pending. See CLAUDE_HANDOVER.md. Implementation remains partial.

28 November (Claude Code): Comparative activity windows enabled from model-step evidence (see docs/ENVIRONMENT_VALIDATION.md). Unit tests cover missing, tied, immaterial ("similar"), stale, wrong-unit, short and beyond-evidence ranges; Worker test proves the window reaches results and that model context is digit-free (proximity words, day part). No place-specific timing claim is made, so the regional window stands alone with a check-hours qualifier as the spec allows; known-hours ranking remains covered by places tests. Precautions still lead results. Model prompt rewritten to avoid digits and validator-banned phrasing, a plausible but unproven cause of the earlier live "unavailable". Live preference explanation still pending: harness cases `outdoor-walking` and `outdoor-play-driving` are ready for legitimate quota.

29November Codex checkpoint fcd0761: new failing Worker/D1 regression reproduced accepted start time becoming invalid during forecast lookup. Fixed by validating times against arrival while evaluating evidence against the post-lookup clock. Targeted 5/5 and full 44/44 tests pass. Current normal Worker invalid-interval recovery preserves previous results; dated IST window presentation implemented. Protected outdoor-walking live harness deferred without dispatch (rollingDay9/10); preference-sensitive live acceptance remains open.

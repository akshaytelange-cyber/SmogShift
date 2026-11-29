# 12: Verify all journeys and perform scoped Companion refinement

Status: ready-for-agent
Implementation: non-live integration/visual checks implemented; live A11 open; three manual accessibility checks owner-deferred until after submission (not passed)
Priority: P0
Blocked by: 05, 10, 11
Approval: owner approved backlog, dependencies and autonomous implementation on 28 November 2026

## What to build

Make the three working journeys consistently accessible, secure and ready for deployment.

## Scope and deliverables

Run the full specification acceptance matrix with recorded evidence. Apply Impeccable critique/audit/polish text guidance only to implemented surfaces, approved identity and real defects. Verify visual fidelity, responsive states, live AI for each feature and privacy/cost protections. Fix regressions in the same slice.

## Specification requirements

All A01–A17 as applicable before production, DESIGN and all approved journeys. Primary source is the SmogShift MVP implementation specification. Confirmed requirements remain binding. Proposed defaults are reversible and provider capabilities require live evidence.

## Acceptance criteria

- [x] Every A01–A16 criterion has pass evidence or a specific unresolved release blocker. No live AI requirement is marked passed using templates or fixtures.
- [ ] All shared and journey-specific loading, empty, stale, missing, invalid, quota, clipboard and error states are reachable and checked.
- [ ] 320 px, tablet, desktop, 200% text zoom, keyboard/focus, contrast and accessible announcements pass the scoped audit. Owner exception29November: current visual200% reflow, screen-reader speech and OS reduced-motion verification are DEFERRED until after submission, NOT PASSED; completed evidence remains intact.
- [x] Critique fixes preserve Companion identity and simplified navigation. No native Impeccable engine, downloads, hooks or paid generation runs.
- [x] Concurrency/security tests remain green after fixes. Scan project assets, logs and public artifacts for secrets/personal payloads and verify size budget.

## Required tests

Automated complete E2E, build, contract, safety and D1 concurrency suites with external seams stubbed. Manual controlled live three-feature demonstration, responsive/accessibility pass and targeted visual critique.

## Dependencies and blockers

Complete the listed blocking tickets first. A validation ticket may complete with a documented capability-disabled result and the approved fallback, except where the specification requires actual live evidence for release. Request provider enablement only with verified free terms and configured budgets. Never bypass persistent controls for live integration tests.

## Human intervention

Owner may provide a real-device review or confirm deployment-account access. No new design approval needed for scoped usability fixes.

## Definition of done

Acceptance criteria and relevant automated/manual tests have recorded outcomes. Deliver an independently verifiable slice, document any capability limitations and keep the app runnable. No credentials in source, logs or evidence. Preserve the approved Companion identity and registration-free flows. Record actual provider validations separately from fixtures. Zero expenditure, no paid fallback, and no automatic retries apply. At implementation completion update tracker status and append non-secret evidence/handoff notes under Comments. Draft publication approval alone never means implementation is complete.

## Comments

29November approved robustness fix3fc4894:malformed successful responses now fail before replacing all three journey states or AirPanel evidence. Test-first reproduction, valid actual Worker fallback/synthetic AI compatibility, full51/51 and focused9/9, build/typecheck/lint/UI guard/security/whitespace pass. Labeled local-only browser fault injection preserved prior results/inputs/edited draft; limited DOM checks foundno sampled label/name/ARIA/legend/alt/duplicate-ID defects. No provider calls or new dependencies. Owner's manual200%/speech/OS motion deferrals remain unchanged; no a11y implementation or visual change. Full assessment/proposal in ROBUSTNESS_ALIGNMENT_REVIEW.md; proposed Outdoor travel-impact context is NOT implemented without approval. Ticket remains partial for mandatory live/other acceptance; no production certification.

Owner instruction29November explicitly defers visual reflow at200% browser zoom, screen-reader speech verification and OS reduced-motion verification until after competition submission. Each remains DEFERRED/NOT PASSED, no longer a pre-submission integration blocker. Preserve all accessibility implementations and completed tests; perform no further optional development/refinement. Ticket12 remains partial for live A11 and any other outstanding acceptance; this deferral does not certify those gates or waive real-device/GPS gaps. Post-submission owner/QA should run the three deferred manual checks on the then-current integrated build and record actual results.

29November final non-live review on unchanged3fae99f:keyboard/labels/status/menu recovery,320/768px reflow and contrast samples pass in ordinary dispatch-off browser; artifact guard passed, existing44/44/build/typecheck/lint/security evidence retained without redundant rerun. Native200% setting confirmed/restored, but current visual capture mismatched; speech/reduced-motion/device checks remain unverified. All non-live accessibility gates are NOT closed; keep this ticket partial. Production/live evidence can overlap recording under unchanged caps per docs/FINAL_ACCEPTANCE_PLAN.md. No provider quotas, source changes, deployment edits or merges in this pass.

Created as a reviewable draft. Implementation has not started. Blocking edges are execution dependencies, separate from the triage label.



Owner explicitly authorised non-live Ticket 12 work before live feature completion. Acceptance ledger: docs/QUALITY_VALIDATION.md; functional evidence and limits: docs/FUNCTIONAL_AI_VALIDATION.md. Companion forms/results, optional context, AI-selected actions, safe actionable errors, preparation timestamps and adjacent copy feedback implemented. Confirmed native 200% zoom and 320/tablet/desktop checks; no native Impeccable engine or hooks. Full suite 39 tests with no skips. Actual Home live inference passed schema/accounting; Outdoor did not yield an accepted AI result, Community full qualitative live matrix remains open. Do not close Ticket 12 or deployment dependencies.

Privacy/size audit passed for current configured-secret exact matches across tracked files/history/browser artifacts; no server configuration in client. Working tree approximately 0.76 MB, reachable history blob total approximately 3.74 MB at audit time. Screen-reader speech was not manually exercised; the full third criterion remains open rather than claiming exhaustive accessibility validation.

28 November UI review/handover: verified ordinary current Worker already serves all three real journeys without fixture banner; removed unreachable legacy placeholder and added production artifact guard. Whole-card home navigation, 180 ms CSS motion/reduced-motion rules, compact feature art, header location disclosure and route heading focus implemented. Sixteen desktop/mobile Home/input/results/editor captures saved at the path in CLAUDE_HANDOVER.md; reviewed-guidance evidence only. Current typecheck/lint/build guard/whitespace pass; full39-test suite was not rerun after this UI diff. Real clipboard readback passed. Fresh zoom/OS reduced-motion/screen-reader checks and outstanding live gates remain unverified. Ticket remains partial. Owner requested controlled stop and Claude handover; no new feature work.

28 November (Claude Code continuation): Full suite 43/43 after model-step windows, AI explanation labels, air-panel reorder and static security headers; typecheck, lint and production UI guard pass. Browser (synthetic fixture, labelled TEST FIXTURE, not live evidence): Home airing window, home air-panel next-lower time, Outdoor short-range explanation and Community labelled AI explanation checked at desktop and 375 px mobile. Real local wrangler build: CSP compatible, fonts load, honest "Reviewed general guidance · AI currently unavailable" with dispatch off. Secret scan: four private values, zero matches in 124 tracked files, 407 history blobs and built assets; no provider host or key names in browser JS; .dev.vars ignored. Size: 0.77 MB tracked, ~2 MB .git. Demo-readiness requirements recorded in docs/DEMO_SUBMISSION_GUIDE.md and now part of release verification. Still open: live A11 for Outdoor/Home/Community, fresh 200% zoom and screen-reader speech, deployment checks (Ticket 13).

29November Codex checkpoint fcd0761: full 44/44 tests/no skips, build/typecheck/lint/UI guard/whitespace pass. Ordinary Worker/browser three-feature input/results and clipboard,1280/320 reflow inspected. Labeled synthetic dated window checked; no live success inferred. Fresh native zoom/screen-reader speech not verified; live A11 gates remain blocked by persistent request-pair headroom. Signing secret rotated privately with same validation session/expiry and unchanged ledger. No production config/worktree/API quota touched. Ticket remains partial; see latest progress section for exact local expiry schedule and integration limits.

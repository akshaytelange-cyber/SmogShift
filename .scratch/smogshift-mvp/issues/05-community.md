# 05: Complete Community as the first live GenAI journey

Status: ready-for-agent
Implementation: partial; mandatory validation outstanding
Priority: P0
Blocked by: 03, 04
Approval: owner approved backlog, dependencies and autonomous implementation on 28 November 2026

## What to build

Let residents and administrators create practical actions and an editable advisory from a short scenario description.

## Scope and deliverables

Deliver all four scenarios, no default choice, optional role/context, visible 500-character counter and scenario placeholders. Enforce LF-normalised Unicode code-point count in browser and Worker. Return up to three actions with actor roles, alternatives and qualitative impact, plus advisory. Protect edited drafts, local copying and manual-copy fallback. Implement full loading/invalid/AI-failure/limited states and bounded necessary clarification.

## Specification requirements

Community implementation and approved journey. A03, A08–A09, A11–A13, A16. Primary source is the SmogShift MVP implementation specification. Confirmed requirements remain binding. Proposed defaults are reversible and provider capabilities require live evidence.

## Acceptance criteria

- [ ] Each scenario produces meaningful validated live GenAI actions/advisory tailored to submitted circumstances and role. Record representative evidence without personal data.
- [x] Whitespace-only, 499/500/501 code points, supplementary Unicode and multiline inputs agree across browser and server. Invalid input sends zero provider calls.
- [x] Edited drafts survive input changes, regeneration and declined replacement. Successful copying uses current edited text and produces no external request.
- [ ] Clarification occurs only when material for safety/usefulness, requires explicit continuation and is bounded as specified.
- [x] Provider failure/quota preserves input and draft with labeled general guidance. Community causes zero environmental dispatch and adds no messaging, export or complaint submission.

## Required tests

Automated browser/Worker journey cases, Unicode boundaries, role-sensitive schemas, malicious descriptions, clarification, overwrite confirmation, clipboard success/failure and quota states. Manual four-scenario review including budgeted live inference and keyboard/mobile use.

## Dependencies and blockers

Complete the listed blocking tickets first. A validation ticket may complete with a documented capability-disabled result and the approved fallback, except where the specification requires actual live evidence for release. Request provider enablement only with verified free terms and configured budgets. Never bypass persistent controls for live integration tests.

## Human intervention

Existing Gemini key setup from 03 must be available. No further account integration required.

## Definition of done

Acceptance criteria and relevant automated/manual tests have recorded outcomes. Deliver an independently verifiable slice, document any capability limitations and keep the app runnable. No credentials in source, logs or evidence. Preserve the approved Companion identity and registration-free flows. Record actual provider validations separately from fixtures. Zero expenditure, no paid fallback, and no automatic retries apply. At implementation completion update tracker status and append non-secret evidence/handoff notes under Comments. Draft publication approval alone never means implementation is complete.

## Comments

Created as a reviewable draft. Implementation has not started. Blocking edges are execution dependencies, separate from the triage label.


## Community server checkpoint

Ticket 05 started immediately after 03: signed same-origin /api/community validates all four scenarios, LF-normalized Unicode code-point length, role and required description before any provider call. Counted Gemini uses only reviewed action IDs and minimal reported context. Disabled/error/limited AI returns labeled sourced general guidance and preserves submitted input; no environmental provider is called. Targeted Community/Gemini tests, typecheck and lint pass. Ticket 05 remains incomplete: UI form/editor, protected regeneration, clipboard, full scenario live evidence and browser acceptance remain outstanding. Dispatch defaults remain off.

## Community UI checkpoint

Added all four unselected scenarios, LF/Unicode character counter, optional role, explicit submit/loading/error states, sourced actions, prior-input labels, editable advisory, protected replacement confirmation, clipboard success/manual-selection fallback and responsive Companion styles. Component remains mounted through route changes and reset clears drafts; edits made during pending generation are protected using current edit state. Build/typecheck/lint and existing Community Worker test pass. Ticket 05 remains incomplete: browser acceptance, clipboard/overwrite interaction tests and representative four-scenario live evidence still required. No new live calls or dispatch enablement.

28 November checkpoint: two protected live scenarios passed (construction dust, waste burning); vehicle idling hit persistent session/hour quota and returned guidance, cleaning dust pending real quota expiry. Browser edit/declined replacement passed; copy feedback passed but clipboard readback mismatched and remains unverified. Four-scenario acceptance and complete browser matrix remain outstanding. Evidence and resumable harness are committed; no quota bypass or default dispatch enablement.


Browser continuation: exact 499/500/501 supplementary-Unicode counters, draft/navigation persistence, accepted/declined replacement, pending-generation edits, actual current-text clipboard readback, simulated clipboard-denial selection and fixture quota fallback pass. See docs/BROWSER_VALIDATION.md. Live four-scenario requirement still incomplete; no fixture substitutes for live evidence.

Live review found waste-burning advisory was warning-only, despite passing schema/accounting. Marked evidence review failed and corrected the Community consumer prompt (shared Ticket 03 adapter unchanged). Must revalidate this scenario after real quota expiry; do not count it as a complete live acceptance pass.


28 November continuation: Refined consumer UI now applies AI-selected reviewed IDs, preserves optional role as unknown, records preparation time and keeps copy feedback beside the editor. Updated browser copy denial/quota/pending-draft cases pass. Full live qualitative matrix remains outstanding.

Controlled handover28November: current ordinary Worker/browser input/results/editor and edited-current-text clipboard passed desktop/mobile review. Required screenshot pairs saved; see CLAUDE_HANDOVER.md. No new live Community inference; failed waste qualitative review and pending idling/cleaning live gates remain open. Implementation remains partial.

29November Codex: all current input/results screens reviewed in ordinary local Worker with dispatch off at desktop1280/narrow320; actual advisory-current-text clipboard equality passed. No new live scenario accepted. Signing rotation retained validation session/expiry/ledger. Mandatory live qualitative gate remains outstanding; no criterion closed using synthetic data.

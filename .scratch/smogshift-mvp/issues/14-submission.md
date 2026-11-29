# 14: Complete competition evidence and submission package

Status: ready-for-agent
Priority: P0
Blocked by: 13
Approval: owner approved backlog, dependencies and autonomous implementation on 28 November 2026

## What to build

Make the deployed MVP reviewable and submit all required competition materials by the deadline.

## Scope and deliverables

Prepare accessible video, architecture/thought-process/AI-usage LinkedIn copy, deployment/repository links and evidence index. Record deadline checklist and handoff for another coding agent. Present claims at actual verified scope and explain free-resource limitations.

## Specification requirements

Submission framing, business objectives and A17. Primary source is the SmogShift MVP implementation specification. Confirmed requirements remain binding. Proposed defaults are reversible and provider capabilities require live evidence.

## Acceptance criteria

- [ ] Video shows all three deployed journeys, meaningful GenAI, evidence/forecast distinction, draft copy and practical outcomes, with readable captions or transcript.
- [ ] All links are accessible to intended reviewers. LinkedIn material explains architecture, choices and AI contribution accurately.
- [ ] Document live AI and cost-control evidence separately from illustrative failure demos. Unresolved release blockers remain visible.
- [ ] Public repository is below 10 MB and contains non-secret setup/test/handoff information. Submission is completed by 29 November 2026, 11:59 PM IST or a concrete missed requirement is reported.
- [ ] Any external publication or final submission has explicit owner authorisation and recorded result. Preparation alone is not reported as submitted.
- [ ] Official video requirements V1–V10 in [docs/DEMO_SUBMISSION_GUIDE.md](../../../docs/DEMO_SUBMISSION_GUIDE.md) are met: under 4 minutes; all three features; visible live inputs and real results; success and invalid/edge cases; clearly identifiable GenAI; proof AI changes with inputs; readable inputs/outputs/evidence; public Drive or unlisted YouTube link; incognito playback verified; recording quota reserved within existing caps (no reset, rotation or cap increase).

## Required tests

Automated link/build/artifact checks where available. Manual video accessibility, reviewer-permission and deployed link check, final competition requirement reconciliation and submission receipt review.

## Dependencies and blockers

Complete the listed blocking tickets first. A validation ticket may complete with a documented capability-disabled result and the approved fallback, except where the specification requires actual live evidence for release. Request provider enablement only with verified free terms and configured budgets. Never bypass persistent controls for live integration tests.

## Human intervention

Yes. Owner controls LinkedIn publication, competition portal submission and any recording/account steps. Prepare everything reviewable before requesting final external-action approval.

## Definition of done

Acceptance criteria and relevant automated/manual tests have recorded outcomes. Deliver an independently verifiable slice, document any capability limitations and keep the app runnable. No credentials in source, logs or evidence. Preserve the approved Companion identity and registration-free flows. Record actual provider validations separately from fixtures. Zero expenditure, no paid fallback, and no automatic retries apply. At implementation completion update tracker status and append non-secret evidence/handoff notes under Comments. Draft publication approval alone never means implementation is complete.

## Comments

Created as a reviewable draft. Implementation has not started. Blocking edges are execution dependencies, separate from the triage label.


29 November (Claude Code, `claude-deployment`): judge-facing README and docs/SUBMISSION_PACKAGE.md drafted (links table, timeline, source-verified recording quota requirement, narration/transcript, LinkedIn draft, repository checklist, evidence index). Nothing published, uploaded or submitted. Open owner decisions: licence, release commit/branch for GitHub, publication approvals.

29 November, 09:01 IST (Claude Code, owner-approved live take 1, profile `recording`, session 88b83ecc…): Walking at 5 km reached Gemini (forecast fetch, count 09:01:09, generation 09:01:10, both charged) but the app showed labelled "Reviewed general guidance": the generated output was rejected by validation or the provider returned an error (model output is not logged by design, so the cause is not inferred). Children's play (count and generation 09:01:35) returned "AI-generated advice" naming Rajwanti Modi Children's Park, stating that walking produces no vehicle exhaust without implying lower exposure, and noting a comparatively better regional evening window (about 8:30 pm IST, model time step). Recording session: 4/10 rolling-day, 4/5 rolling-hour; global 6/100. Take 2 earliest 10:03 IST; recovery Walking pair (take1b) earliest about 11:05 IST, which would use the session's last 2 requests.

29 November, 10:04–10:05 IST (Claude Code, owner-approved live take 2, same `recording` profile/session 88b83ecc…; the 10:03 scheduled start failed at Chrome launch before any page loaded, no request sent; rerun 10:04 with a launch retry): Home airing out returned "AI-generated advice" with a real comparatively lower airing window and an explanation linking necessary ventilation, coarse regional context and source control (count+generation 10:04:39). Community construction dust returned "AI-generated advice" with an input-specific advisory and the contractor containment action (count+generation 10:05:23). The 501-character refusal sent no request. Scripted advisory edit defect (agent fault): the End key moved to the end of the visual line, so the sign-off was inserted mid-text; the final edit ends take 2 on the genuine unedited advisory frame (63.89 s) held for 5.5 s with an honest caption, and omits the edit and copy. Recording session: 8/10 rolling-day; global 10/100. Neither core feature fell back; the remaining recovery pair is reserved for an AI Walking result (earliest about 11:05 IST) pending owner approval.

29 November, about 12:00 IST (Claude Code, owner-authorised publication): owner created empty public repository https://github.com/akshaytelange-cyber/SmogShift. Added remote `publication`; dry run listed only `claude-deployment -> main`; pushed `refs/heads/claude-deployment:refs/heads/main` (898 objects, 463 KiB) with follow-tags off. Signed-out verification: `git ls-remote --refs` returns exactly one ref, refs/heads/main at 2c8347ce0698d865e1bf0a1fe769e08d9e5dac17; GitHub API visibility public, default branch main, licence MIT. Fresh clone: 1,057,873 tracked bytes + 548,174 bytes .git = about 1.6 MB, no recordings, profiles, .dev.vars, .wrangler or agent folders. Local branches claude-deployment and master preserved; no tags or internal refs pushed. Pending: website field (owner), README/package link updates after video upload and LinkedIn post (separate push approval).

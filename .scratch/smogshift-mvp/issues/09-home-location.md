# 09: Connect Home location and explicit environmental loading

Status: complete
Implementation: complete locally; supported/unsupported/outside fixtures, manual fallback, keyboard and confirmed 200% browser zoom verified
Priority: P0
Blocked by: 01, 06
Approval: owner approved backlog, dependencies and autonomous implementation on 28 November 2026

## What to build

Let visitors preserve a Mumbai locality and deliberately check environmental context before choosing a feature.

## Scope and deliverables

Complete the shared locality selector, consent-based geolocation/manual fallback and clear reset. Connect Check local air to guarded observation/forecast response. Preserve location and in-tab context across routes/browser history, label stale/prior-context data and keep all entries usable.

## Specification requirements

Shared UX, privacy/cache defaults and approved home. A01–A03, A13, A16. Primary source is the SmogShift MVP implementation specification. Confirmed requirements remain binding. Proposed defaults are reversible and provider capabilities require live evidence.

## Acceptance criteria

- [x] No entry, idle, route return or location change triggers upstream refresh. Check local air submits once and displays sourced station and distinct regional forecast context.
- [x] Denied location permission and unsupported coverage retain a usable manual path. No mandatory precise location or registration.
- [x] Location persists across all screens as specified, reset clears device state without resetting server counters, and old evidence cannot appear current for a new locality.
- [x] Three equally prominent Companion entries remain available through data error, partial/stale response and quota exhaustion. Bricolage/Figtree notices and approved illustrations are preserved.

## Required tests

Automated browser permission/manual selection, location-switch race, explicit loading, stale cache, history and reset cases. Manual 320 px/tablet/desktop keyboard, zoom and source disclosure review.

## Dependencies and blockers

Complete the listed blocking tickets first. A validation ticket may complete with a documented capability-disabled result and the approved fallback, except where the specification requires actual live evidence for release. Request provider enablement only with verified free terms and configured budgets. Never bypass persistent controls for live integration tests.

## Human intervention

Uses verified provider setup from 06. Manual device geolocation permission may require owner/browser interaction.

## Definition of done

Acceptance criteria and relevant automated/manual tests have recorded outcomes. Deliver an independently verifiable slice, document any capability limitations and keep the app runnable. No credentials in source, logs or evidence. Preserve the approved Companion identity and registration-free flows. Record actual provider validations separately from fixtures. Zero expenditure, no paid fallback, and no automatic retries apply. At implementation completion update tracker status and append non-secret evidence/handoff notes under Comments. Draft publication approval alone never means implementation is complete.

## Comments

Created as a reviewable draft. Implementation has not started. Blocking edges are execution dependencies, separate from the triage label.


28 November checkpoint: shared checked locality choices persist for seven days (optional device storage), consent-triggered geolocation suggests a supported area without sending precise coordinates, manual selection remains independent, and reset clears local choices/evidence without quota reset. Explicit Check local air uses the signed same-origin gateway; duplicate work is suppressed and previous evidence remains tied to its submitted area across loading, route navigation and browser back.

Actual browser validation: disabled-source recovery preserves all entries; selected locality survives reload without air refresh; reset while device-location request pending cannot restore old selection; keyboard area selection and Tab access work. One guarded live workerd forecast rendered with times/source/model resolution. Changing Bandra to Dadar while the request completed displayed Bandra previous selection. Source disclosure and 320 px/desktop rendering checked. Browser back retained evidence without new source call. Found/fixed workerd rejecting redirect:error: use manual redirects and reject non-OK status. Boundary regression first failed then passed. All failed external attempts remain reserved. Both local dispatch gates restored off and server stopped.

Not complete: controlled denial/unsupported/out-of-coverage geolocation browser cases and confirmed 200% zoom need browser/device support; keyboard zoom shortcuts did not establish zoom state. Stale/expiry/source isolation tested at Worker/D1 seam; controlled stale/limited UI browser regression remains outstanding. Acceptance boxes remain open until the complete required browser suite is evidenced. No private location captured or permission granted.

Further browser checkpoint: loopback-only scripts/browser-fixture.ts serves the real UI/Worker with actual local D1, a visible synthetic banner and upstream fixtures only. Policy-denied geolocation/manual recovery, previous-selection label, stale evidence, quota-limited response, navigation/history and reset passed browser automation assertions. Final synthetic dispatch count was exactly two successful explicit checks; limited/selection/navigation/reset dispatched none. The rebuilt UI now keeps retrieval time visible, updates local age without upstream calls, labels stale evidence and suppresses values older than 24 hours. Final 320 px rebuilt fixture check passed for the aged warning. See docs/BROWSER_VALIDATION.md. Needs-info is only for verified 200% zoom and actual-device/unsupported/out-of-area geolocation coverage; IAB exposes no zoom or device-position controls.

Native Chrome follow-up: confirmed 110% and 125% in a separate task tab. User activity returned to another tab before 200%; stopped native interaction and preserved the existing page state. Confirmed 200% remains outstanding. Test fixture server stopped; see browser validation log.


28 November completion: supported canned geolocation selects the checked Bandra West area with zero environmental dispatch; unsupported/outside and prior denial retain manual selection. Explicit lookup/source/time, prior-area labeling, reset and route preservation pass. Native Chrome confirmed 200% browser zoom; responsive and keyboard checks pass. This does not claim actual GPS permission/hardware or screen-reader speech testing. Details: docs/BROWSER_VALIDATION.md and docs/QUALITY_VALIDATION.md.

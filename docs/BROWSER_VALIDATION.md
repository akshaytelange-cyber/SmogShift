# Local browser validation — 28 November 2026

Owner update29November: visual200% browser reflow, screen-reader speech and OS reduced-motion verification are explicitly **DEFERRED until after competition submission, NOT PASSED**. Their earlier pending verification records remain truthful; this approval changes timing and removes those three pre-submission blockers only. Preserve all existing accessibility behavior and completed browser/test evidence. No new browser or provider validation was run for this documentation update.

## Actual runtime and source evidence

Official `workerd 2026-11-27` executes in the current Codex Windows executor. All three local D1 migrations pass. The built Companion UI was served by Wrangler on localhost; the database check showed connected with dispatch disabled. The prior Smart App Control/DNS/browser-origin blockers were not reproduced after the owner's environment changes.

The explicit Home air check succeeded through **actual workerd**, D1 reservation and the public keyless forecast API. Its Bandra forecast retrieved at 17:39 IST was rendered with PM2.5 unit, sample time, source links, approximate 45 km scale and distinct unavailable station observation. Bandra evidence stayed labeled **previous selection** after Dadar selection while the request completed. Browser back preserved its in-tab context without another source call. Sources and timestamps remain visible with relevant uncertainty. This is not live AI, station or route validation.

The first workerd attempt and a diagnostic attempt failed because `redirect: error` is unsupported by workerd. Both remain charged. The adapter now uses manual redirects and rejects non-success statuses, preventing redirect-following without relying on a browser-only mode. A boundary regression was observed failing before the fix and passing afterward. No TLS/security control was changed. Temporary diagnostics were removed. Both local dispatch gates were restored off and the local server stopped.

## Controlled browser regression evidence

`npm run build`, then `node scripts/browser-fixture.ts` serves the real built UI and Worker handlers with actual local D1 at **http://127.0.0.1:8790**. The separate host avoids sharing the real localhost session cookie. The fixture uses only synthetic upstream responses, a disposable test secret/database and a visible TEST FIXTURE banner. It binds loopback only and never supplies the real fetch transport to the forecast adapter. Its geolocation Permissions-Policy is intentionally restrictive for the denial test; production policy is unchanged.

Executed with browser automation, not screenshots alone:

1. Entry showed no selection and disabled Check local air. Device location was denied by test policy; the manual selection path remained usable.
2. Manual Bandra selection and explicit check entered loading and returned a synthetic forecast. Changing selection to Dadar retained Bandra's previous-selection label.
3. The test server mode was changed to stale (synthetic old retrieval time). The next explicit check showed **Stale evidence** alongside the modeled value and retrieval time. Feature navigation remained usable.
4. Community entry and browser back preserved the Dadar evidence. Neither action dispatched.
5. In limited mode, another explicit check returned the information-limit message while preserving the area and old evidence. It dispatched nothing.
6. Reset cleared selected area/evidence, disabled Check local air and stated that usage limits still apply. Earlier pending location/reset behavior and seven-day locality reload were also inspected in the actual app.

Final fixture counter was **two synthetic dispatches**, exactly the two deliberate successful checks. Browser automation asserted permission fallback, previous context, stale label and completed quota response. The first quota assertion ran while loading; after the response, it passed. The fixture server was stopped cleanly. These fixture numbers and times are not environmental evidence.

For deliberate reproduction, set a fixture mode using POST `/__fixture` with same-origin header and JSON `{"mode":"available"}`, `{"mode":"stale"}` or `{"mode":"limited"}`. Mode changes clear only the disposable public-evidence cache, preserving test reservations; `/__fixture` returns the synthetic-dispatch count. This endpoint exists only in the loopback test server, never the production Worker.

## Responsive and accessibility results

Inspected desktop, 768 px tablet and 320 px mobile. The original header overflow at 320 px was fixed with wrapping/shrinkable controls, then rechecked without horizontal scrolling. Expanded live source text and timestamps fit at 320 px. Keyboard selection and Tab access to location tools work; primary controls have visible focus. Buttons and locality control target at least 44 px. Calculated specified palette contrast: navy/white 15.69:1, muted/white 6.21:1, secondary/sky 8.27:1, white/tangerine 4.88:1.

**Outstanding:** IAB advertises viewport/visibility controls only. Keyboard zoom shortcuts did not establish a verifiable 200% state, so 200% text zoom is not claimed. Actual device touch/browser behavior, unsupported-geolocation engines and out-of-area device coordinates remain untested. Ticket 09 stays partial for these required validation gaps; full cross-journey accessibility/release validation remains Ticket 12. No precise device location or permission grant was used.

## Native Chrome follow-up

A separate task tab was opened in existing native Chrome for the zoom check. Chrome reported 110% then 125%. User activity switched back to their other work before 200%; native interaction stopped immediately after observing the change, and the existing page remained at its prior 90% zoom. No existing tab content was changed. The task tab may remain open at its last test zoom. The fixture server was stopped. This follow-up does not close the confirmed-200% validation gap.

## Community and advice journeys — 28 November continuation

All checks below used the loopback fixture with a visible synthetic-data banner. They do not establish live Gemini success.

- Community: required/no-default scenario, scenario placeholders, exact 499/500/501 supplementary-Unicode counters, rejection above 500, multiline text, edit persistence through SPA navigation, declined and accepted replacement passed. Current edited text matched actual clipboard readback after Copy (superseding the earlier mismatched readback). Regeneration during an edit preserved the latest draft. Real persistent fixture quotas produced the visible AI-limit/general-guidance state without discarding the edited advisory.
- Clipboard denial: this IAB ignored the fixture's clipboard-write Permissions-Policy restriction, so that restriction alone did not test failure. Explicit fixture-only synthetic rejection (`--deny-clipboard`) then produced the manual-copy message and selectionStart=0/selectionEnd=value.length. No production clipboard API or permissions were changed.
- Home: all five activities submitted with locality/equipment/sensitivity omitted and displayed the appropriate reviewed action. Specifying existing outdoor exhaust selected its action under a synthetic validated model response. Fresh regional source/time text displayed correctly after the retrieval-clock fix. Changing inputs marked prior output; missing evidence and limited AI stayed labeled. Expanded support and 320 px/768 px rendering fit; visible keyboard focus reached the next disclosure.
- Outdoor: all five activities, unselected initial state, missing-activity validation, jogging no-result state, mapped child/sports/family options, three-first/local expansion, correct destination/mode Maps URLs, source/hour/access uncertainty and precautions-first order passed. No real route time or comparative activity window was claimed.

Reproduce ordinary no-AI fallback with `node scripts/browser-fixture.ts`; use `--gemini-fixture` for clearly labeled synthetic structured responses and persistent disposable test quotas, and `--deny-clipboard` for explicit clipboard failure injection. These switches are confined to the loopback script, not the production Worker. Disposable fixture restarts are not live quota resets. The actual live-validation DB/session is separate and never reset.

Remaining: Community four-scenario live evidence (two successful, two pending), Home/Outdoor material-context live evidence, confirmed 200% text zoom, full keyboard/device matrix and remaining release acceptance. No fixture is used to mark live requirements complete.

Browser follow-up: Outdoor custom datetime values initially disappeared on another state update because this browser's date widget emitted input without the expected change event. Added input-event handling alongside change, plus safe date conversion. Recheck retained both Mumbai values through submission; a past range returned validation while preserving the previous plan. Driving Maps links use travelmode=driving. Cross-feature reset cleared activity/results/advisory/description/location while retaining quota identity. All four Community scenarios displayed the correct sourced fallback action. Community and Home narrow/tablet editor/action views fit. These checks remain synthetic, not live evidence.

## Actual local Worker advice smoke

The built production Worker ran under Wrangler/workerd with normal external dispatch disabled. All 14 feature submissions (five Home, five Outdoor, four Community) returned HTTP 200 labeled general guidance. Outdoor returned real curated mapped candidates, including honest zero-result jogging coverage. Non-secret evidence: .scratch/smogshift-mvp/evidence/advice-workerd-smoke.json.

Browser keyboard Home submit, Community submit/edit/actual clipboard readback, and Outdoor submit/local expansion also passed against actual workerd using fresh loopback host 127.0.0.2. Existing 127.0.0.1/localhost browser requests failed while fresh terminal sessions worked; the fixture's signed cookie definitely shares hostname scope across ports, and stale signing cookies may also exist from key rotation. Fresh isolated host worked without weakening cookie validation. Treat local hostname isolation as test setup; never reset the separate live-validation session/counters. Confirmed 200% text zoom and actual device behavior remain outstanding.

## Refined journey and zoom continuation

Native Chrome test window explicitly showed Zoom: 200%. Inspected reflow of Home cards and all three feature forms, and completed a Home submit/result at that zoom. Restored the original 125% for the test host and closed only the new test window. This supersedes the earlier unconfirmed-200% result. It is browser zoom evidence; actual screen-reader speech/physical-device behavior was not tested.

Latest 320 px and 768 px layouts retain readable controls/results. At 320 px, document clientWidth and scrollWidth both measured 305 px (scrollbar excluded), with no horizontal overflow. Radio-label pointer activation and keyboard submit work; route changes focus main. Direct source/cost/Maps link names are meaningful.

Supported/unsupported/outside geolocation stubs are clearly labeled fixtures and retain the native denial policy. Supported canned coordinates suggested Bandra West with zero environmental dispatch; unsupported/outside cases retained manual selection. Explicit Colaba lookup loaded separate regional/station states; changing area kept Colaba labeled previous selection.

After the refinement, Community selected-action rendering, copy failure selection and adjacent status, timestamp retention, quota fallback/draft protection, and per-activity household memory were rechecked. An interrupted connection preserved both report and edited advisory. The actual Worker rejected a stale/mismatched local browser session with the new specific message; fresh signed actual-Worker requests succeeded for all three features and returned preparation timestamps. No cookie control was weakened.
# 29 November final non-live continuation

No source change after accepted3fae99f. Ordinary built Worker at127.0.0.4:8787 with dispatch off:skip link focuses main; card Enter focuses route heading; radio Space/Arrow changes selection with solid focus outline; all three keyboard submit paths return labeled guidance. Community501-character supplementary-Unicode error, described invalid state and retained prior result pass. Editor Tab exits to visibly focused Copy advisory; menu Escape closes and focuses locality. Community visible controls have labels.320px routes each have one visible h1 and305px client/scroll widths;768px Community has753px client/scroll widths, no overflow. Rendered sampled text contrast:CTA4.88/status9.41/safety8.78:1. No checked console warnings/errors.

Native Chrome window opened separately through the Windows Run UI after the old minimized-window blocker. User input took priority; resumed after the owner said to use the browser. Native tree confirmed200% and valid Home content; screenshot capture mismatched another window, so fresh visual200% reflow is not certified. Reset to100% confirmed and owned window closed; original windows untouched. Screen-reader speech and actual OS reduced-motion behavior remain unverified. Background viewport override reset. No Gemini/Open-Meteo/CPCB/HeiGIT dispatch, no fixture presented as live evidence. All available scoped checks passed, not exhaustive accessibility certification.

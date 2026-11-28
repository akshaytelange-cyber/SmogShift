# SmogShift Companion design

## Authority and scope

Extracted on 28 November 2026 from the supplied `SmogShift — Home screen directions.html` export outside the repository. Approved sources are page 10, **C · Companion refined — Mobile home** (390 × 1180 artboard), page 11, **C · Companion refined — Desktop home** (1440 × 1080 artboard), and page 6, **C · Companion — Design system**, for compatible visual foundations only. Pages 10 and 11 override older card, navigation and functionality examples on page 6. All other directions are excluded.

Use with [PRODUCT_BRIEF.md](docs/PRODUCT_BRIEF.md), [MVP_DECISIONS.md](docs/MVP_DECISIONS.md) and the domain glossary. This document governs visual identity; it does not establish live environmental facts or add features. The three feature screens must extend this system during prototyping.

For feature-screen hierarchy, interactions and failure states, follow [approved feature journeys](docs/design/FEATURE_JOURNEYS.md). Outdoor Planner results lead with an actionable plan or precaution, supported regional window and ranked options with integrated concise explanations; detailed environmental evidence is expandable. Keep material uncertainty visible alongside recommendations. Component proportions, spacing, radii and illustration placement may be refined while preserving the Companion identity.

Home Air Advisor results lead with contextual practical actions and concise integrated explanations of how reliable current outdoor conditions influenced them. Ventilation forecast windows are conditional, never universal open/close-window instructions. Location and household context are optional; clearly labeled general guidance remains available when context/data or AI is unavailable. See the approved journey for safety and failure-state details.

All three feature journeys are approved. Community uses a scenario-led form, a 500-character description with visible counter, optional role/context, actionable recommendations and an editable advisory for local copying. Distinguish personal actions from actions requiring responsible parties; protect edited drafts before replacement. Do not add decorative environmental fetches, complaint submission, messaging integrations or PDF export. See the journey record for complete states and boundaries.

**Confirmed UX amendment:** Home is the central entry point for all three features. Remove home-screen activity/scenario shortcut chips, top navigation tabs and the mobile bottom navigation bar. Retain the SmogShift logo and location selector in the header, the environmental information section, and each feature's illustration, title, description and one card-wide navigation link. Select activities/scenarios on the corresponding feature screen without a default selection. Provide Back to home on every feature screen, make the logo link home, support browser back navigation and preserve the selected location between screens. These decisions supersede the original reference's navigation and shortcuts for subsequent prototyping, specification and implementation while preserving the Refined Companion visual identity.

## Visual character

An approachable, activity-led companion: white paper, expressive compact headings, navy text, warm tangerine actions, quiet sky surfaces and flat dusk illustrations. Lead with “What would you like to do today?” and three equally prominent starting points. Air quality supports the decision rather than dominating the page. Use ordinary language, generous readable spacing and 12-hour local time with timezone context when needed.

Keep the three cards consistent in border, heading hierarchy, illustration treatment and action strength. Do not turn the Outdoor Planner into an oversized hero that subordinates Home Air and Community. Avoid generic gradient heroes, glass panels, decorative glows, excessive shadows, chatbot-first layouts and invented sustainability scores. The brand wordmark is lowercase `smogshift`, with `shift` in tangerine; the tagline remains “Better decisions. Cleaner surroundings.”

## Colour tokens

These values come directly from the approved artboards. Brand colours and severity colours serve separate purposes.

| Token | Hex | Role |
|---|---|---|
| Paper | `#FFFFFF` | Page and card ground; text on filled actions |
| Night navy | `#1B2140` | Primary text, selected choices, silhouettes, outline icons |
| Tangerine | `#C9431D` | Primary actions, wordmark accent, feature labels |
| Tangerine hover | `#A33615` | Exported link hover colour |
| Clear sky | `#EAF1FA` | Location pill, environmental context panel, illustration fill |
| Dusk | `#F6E3D5` | Warm illustration background |
| Peach | `#F2A57E` | Refined illustration sun, curtain and window accents |
| Landscape blue | `#3E4A7A` | Landscape and illustration detail |
| Secondary text | `#3E4562` | Supporting descriptions |
| Muted text | `#5A6078` | Metadata and supporting labels |
| Card divider | `#E3E7EF` | 1 px borders and rules |
| Choice border | `#D5DAE6` | Outline chips |
| Sky divider | `#CFDBEB` | Divider within the mobile air panel |

Page 6 describes illustrations as navy/dusk/sky, but the refined approved artboards also use peach, landscape blue and small tangerine accents. Preserve those refined compositions; do not introduce AQI severity colours into decorative artwork.

Page 6's severity swatches are Good `#3A8D4E`, Satisfactory `#9BC25A`, Moderate `#E8C33A`, Poor `#EE8A2E`, Very poor `#B8352B` and Severe `#8E2A3C`. These are visual references, not verified thresholds or a universal AQI scale. Implement categories only from a verified index definition; label the index explicitly. Do not apply Indian AQI categories to US/European AQI by copying the artboard labels. Always pair colour with text and a value when available. Recheck contrast; the source's contrast claim is not a completed accessibility audit.

## Typography

Use **Bricolage Grotesque** for headings and the wordmark, and **Figtree** for body, controls and metadata. Use sans-serif/system fallbacks while fonts load. Font binaries were not extracted; preserve the supplied [font notices](docs/design/FONT-LICENSES.txt) when later obtaining/distributing font files. The export contains subset references, not proof of complete family coverage.

| Use | Mobile page 10 | Desktop page 11 |
|---|---|---|
| Wordmark | Bricolage 700, 19 px, tracking −0.02 em | 24 px, same weight/tracking |
| Main heading | Bricolage 600, 30 px / 1.1, −0.025 em | 56 px / 1.04, −0.03 em |
| Feature heading | Bricolage 600, 21 px / 1.15, −0.015 em | 28 px / 1.12, −0.02 em |
| Body | Figtree 400, 15 px / 1.45 | 16 px / 1.5 |
| Intro description | Compact mobile introduction | 18 px, secondary text, max 30 em |
| Feature labels | 11 px, 600, uppercase, 0.06 em | 12 px, same treatment |
| Supporting text | 13 px | 13–16 px according to hierarchy |
| Feature-screen choice chips only | 13 px | 14 px |

Page 6's general 32 px heading and 22 px subheading examples are subordinate to the refined home sizes above. Its 13 px minimum body guidance remains useful: 11–12 px artboard text is compact labeling, not a model for long explanations or essential safety information. Increase compact labels when readability needs it. Do not force the mobile heading's exported `<br>` onto every viewport; preserve its composition through responsive wrapping.

## Spacing and layout

Use a practical spacing set of 4, 6, 8, 10, 12, 14, 16, 18, 20, 24, 26, 32, 40 and 48 px derived from the artboards. The values are observed references rather than an obligation to create one token per value.

**Mobile reference:** 20 px page gutters; header top padding 18 px; introduction top gap 20 px. Air panel follows at 18 px, with 16 px corners and 14 × 16 px padding. Its observation and forecast sections stack, divided by a 1 px sky rule. Feature stack starts 26 px later with 14 px card gaps. Each card has a 1 px border, 16 px corners, 14 px padding, a 96 × 96 illustration with 12 px corners, and a 14 px gap to the text column. Remove the shortcut row and button; retain a small arrow with comfortable separation from the illustration/text group, inside the single card-wide link. Allow the card to shrink naturally without retaining an empty chip-sized row. Finish with comfortable content padding and safe-area clearance, with no reserved space for the removed bottom navigation.

**Desktop reference:** centred container, max-width 1240 px including 40 px side padding. Header has 20 px vertical padding and wraps if necessary. The introduction and air panel sit alongside each other using flexible bases of 460 and 440 px with a 64 px horizontal gap. That section has 40 px top and 48 px bottom padding. Inside the air panel, columns use auto-fit with 200 px minimums. The three feature cards use equal grid tracks with 300 px minimums, 24 px gaps, 20 px corners, 190 px illustration height and 24 px content padding. Card bodies align a small directional indicator at their lower edge; the entire card is the navigation link. Footer has a top divider and muted explanatory text.

After removing desktop shortcut rows, use 12–16 px spacing between each description and directional indicator. Keep cards equal in prominence and equal in height within a grid row, with aligned actions and content-driven height. Do not preserve obsolete fixed heights or fill the removed space with extra controls. Validate the revised mobile and desktop card proportions during prototyping, including long descriptions and enlarged text.

## Responsive implementation guidance

The export provides separate artboards, not a complete responsive stylesheet or verified breakpoint set. Implement content-driven transitions: stacked compact cards on narrow screens and an expanded three-card grid when content fits. Keep the logo and location selector in the header at all widths; remove navigation tabs and bars rather than repositioning them. Intermediate widths may use two cards per row without changing their prominence. Use flexible widths and `minmax(0, 1fr)` text columns so narrow screens and large text do not overflow. Home cards have no choice chips at any viewport; feature-screen choices may wrap as needed.

Do not implement the artboard's fixed 390 px width or minimum heights as production constraints. Use the 96 px square illustration compositions for compact cards and the 380 × 190 compositions for wide cards; they are deliberately different artwork, not interchangeable crops. Rebalance whitespace after removing tabs, the bottom bar and shortcut rows; avoid blank placeholders or artificial heights. Breakpoints and final behavior require browser verification at narrow widths, tablets, desktop and text zoom.

## Navigation and controls

Home is the central entry point. Each complete feature card opens its corresponding feature screen. The header contains the SmogShift logo and location selector, with no top navigation tabs or mobile bottom navigation bar. Clicking the logo returns home. Every feature screen provides a consistently placed, clearly labeled **Back to home** action. Support standard browser back navigation through the screen history; Back to home always targets Home, regardless of the previous history entry. Preserve the selected location when moving between screens, returning home or using browser back.

Do not carry over page 6's Saved tab, reminders, saved-place behavior or older single-feature navigation. No registration gate or repeated daily schedule form is introduced by this design. The sky location pill changes the location; Bandra West is only the artboard example, not a verified current location.

Feature-submit actions use white Figtree 600 text on tangerine, with 14 px corners and approximately 52 px height. Home cards use a small directional indicator rather than an orange button, and the complete card supplies the accessible navigation target. Choices use fully rounded outlines, 1 px choice border, 12–14 px horizontal padding and an exported 40 px minimum height. Selected choices may use navy fill and white text from page 6. Secondary actions use navy outline/text; no shadow is needed. Preserve visible keyboard focus and clear hover/disabled/loading states; these states are implementation requirements and are not fully designed in the export. Prefer at least 44 px touch targets during refinement, expanding the 40 px reference controls without changing their character.

| Feature | Home heading / card link name | Opens |
|---|---|---|
| Outdoor Activity Planner | Plan time outside | Outdoor Planner |
| Smart Home Air Advisor | Breathe easier at home | Home Advisor |
| Community Clean Air Assistant | Clean up your street | Community Assistant |

Each home card is one semantic anchor, with no nested button or secondary link. Its small directional SVG arrow communicates clickability. The entire card opens the corresponding feature screen. Opening that screen does not preselect an activity or scenario: the user makes the selection there. Keep the complete approved activity/scenario lists on those screens, including sports, family outings, purifier use, general indoor reduction and common-area cleaning where specified. Any “Dust” choice must distinguish the approved construction and cleaning scenarios.

Feature-screen entry alone must not make external API calls. Trigger feature-specific requests only when required inputs are available and the user explicitly requests results. Navigation and activity/scenario selection alone do not submit a request. Present a clear results action and explain missing required inputs; apply the existing persistent quota reservation and kill-switch rules when a request is dispatched. The home card and navigation actions open the journey rather than generating results.

## Environmental information

Keep observation and forecast distinct in text, iconography and structure. A solid numeric circle denotes a station observation; a dashed navy circle and approximation treatment denote modeled forecasts. Mobile badge references are 46 px observed / 42 px forecast; desktop references are 52 / 48 px. The observation has station identity and observation time. The forecast has a regional-model label and forecast validity time; show provider, retrieval time and index scale where relevant. Offer the “Observed vs forecast — what's the difference?” explanation.

The export's 168, ~110, Moderate, PM2.5, Bandra station, 12:30 PM, evening improvement and 6 PM minimum are **illustrative concept content**, not real observations, forecasts or validated station metadata. Never copy them into a live default. The source's “western Mumbai” model label must not imply neighborhood precision unsupported by the actual forecast grid. Display stale/missing/error states honestly and avoid comparing incompatible index values. Do not infer indoor AQI from outdoor context. Explain comparative forecast windows without calling them safe or asserting health outcomes.

## Illustrations and extension to feature screens

Six extracted SVGs live under [docs/design/assets](docs/design/assets), one compact and one wide composition for each feature. They retain the approved flat shapes, colours, strokes and accessible labels. Use decorative images with empty alternative text when the adjacent heading supplies the full meaning, or a concise equivalent description when the image conveys additional content. Keep outline navigation/control icons simple, navy/currentColor, typically 14–24 px with approximately 2 px strokes. Tiny generic icons were not duplicated as asset files.

Extend the same logo/location header, Back to home pattern, type hierarchy, cards, feature-screen choice controls, actions and evidence panel to the three feature screens. Outdoor results need readable hours/route unknown states and ranking explanations. Home advice uses activity and optional context choices without an invented indoor-AQI gauge. Community advice uses editable text and manual copying with no auto-send affordance. Keep loading, missing data, quota exhaustion and error states within the same visual system. Roadmap items, if shown, must be explicitly Coming Soon and must not compete with working actions.

## Extraction, provenance and limitations

The source was read as text; its manifests were parsed as JSON, base64 decoded and gzip decompressed. Only approved page templates and their SVG nodes informed this extraction. Exported JavaScript, the custom-element runtime and prototype logic were never executed or copied. SVG export-only attributes `sc-camel-view-box` and `sc-camel-preserve-aspect-ratio` were normalised to standard `viewBox` and `preserveAspectRatio`; the SVG namespace was added. Geometry was preserved, and extracted SVGs were checked for scripts, external references and event handlers.

See [asset provenance](docs/design/README.md) and [font licence notices](docs/design/FONT-LICENSES.txt). No font binary, other design direction or full HTML export is included. No independent SVG licence notice was found in the selected SVG nodes; no new licence is asserted. Existing font notices do not license the illustrations. This was static source inspection, not a rendered screenshot comparison; responsive behavior, interaction states and accessibility need verification during prototyping. The source file was readable with existing permissions; no additional file access permission was required.


## Approved clickable-card amendment — 28 November 2026

This amendment supersedes the exported home-card orange/circular CTA treatments described above. Remove the large orange home-card buttons. Each complete illustrated card is a single keyboard-focusable anchor with its title as the accessible name and a small directional SVG arrow. Keep three equal-priority entries, location preservation and standard browser link behavior. No nested interactive targets.

On a fine hover pointer, lift the card by about 3 px with a soft downward shadow and move the arrow about 3 px up/right. Use lightweight CSS transform/shadow/border transitions around 180 ms. Focus has a clear tangerine outline. Reduced-motion preference removes the movement and transitions; no parallax, 3D or animation library.

Keep feature-page artwork secondary: approximately 56 px desktop and 40 px mobile, compact heading/copy and primary activity/scenario controls near the top. Consolidate device location/reset into the header location control disclosure, keeping the native area selector directly available. Optional household/time/role preferences remain collapsed; changing an area or opening a disclosure never calls a provider. Route changes focus the current heading. Source/data limitations remain clear but detailed evidence follows actions.

For the compact home composition, reduce initial evidence-panel padding and desktop illustration height as needed so all three card titles are discoverable in a normal desktop viewport. Mobile uses the approved square artwork, text and small arrow, with one click target per card. These changes preserve Bricolage Grotesque/Figtree, white/navy/tangerine/sky colors and the existing simplified navigation.

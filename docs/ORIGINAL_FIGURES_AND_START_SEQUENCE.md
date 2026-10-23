# Original figures and Start Sequence — 23 October 2026

## Result

This batch expands an existing Work case with real source figures and adds a separate, bilingual browser game. The original project narrative, two existing games and other tools remain available.

- `/work/urban-systems#greenway-gallery-title` and the Chinese counterpart: three original figures, contextual commentary, expandable source drawers and native image links with enhanced modal viewing.
- `/life/start-sequence` and `/zh/life/start-sequence`: an original five-round racing-start game, with start and signal-decision modes, a per-round record, timing summaries and copyable text.
- Formula 1, Gaming and the existing game room link to the new game. The game-room chapter bar provides a direct link. Directory, quick navigation, reading catalogue, shared discussion identity, language alternates and sitemap include the new route.
- The Singapore directory description no longer freezes an easily outdated scene count. The hub itself retains its derived scene count.

No package, external API, paid service or remote data store is added. Game records last for the current page visit and are not account-synchronised. The existing public-account deployment boundary is unchanged.

## Verified base

PR #52 was confirmed squash-merged at `0d3a73793729e2fb747b6ac003464be1bb6450aa`, tree `122ea11ab70968e85e062e2f77565a28e1b7f702`, matching the local source tree before editing. Production initially still reported #51; a later uncached `build-info.json` read confirmed revision `0d3a73793729`, built at `2026-10-23T10:33:51.963Z`. This review batch does not merge or deploy itself.

## Greenway source exhibition

The current Drive source was resolved by metadata and read as an exported PDF: **Copy of Pedestrian Greenway Optimization System Report**, SYSEN 5400, dated 17 May 2023 on the cover. Its Drive metadata was unchanged since 27 July 2024. The 173-page export was 7,225,300 bytes; SHA-256 `48c6f56a73362f747fb08a8bcf3603e9bcb199e4d941634eeb6a1f23a1c2516c`.

The cover, relevant figure pages, surrounding analysis and conclusion qualifications were checked. The figure images are rendered crops of the report, not recreated charts or recovered raw datasets. Page numbers displayed on the website follow the report's printed numbering.

| Public image | Figure | PDF page / printed page | Crop in PDF points | Export dimensions |
| --- | --- | --- | --- | --- |
| `public/work/greenway/needs-to-goals.webp` | 2.5, Stakeholder Needs to Goals | 12 / 11 | 58, 247, 553, 524 | 1485 × 831 |
| `public/work/greenway/cost-performance.webp` | 3.9, Cost vs. Performance | 35 / 34; caption on 36 / 35 | 107, 312, 505, 716 | 1194 × 1212 |
| `public/work/greenway/decision-sensitivity.webp` | 3.13, Connectivity and Sensitivity | 41 / 40 | 70, 70, 533, 254 | 1389 × 552 |

The three WebP assets total 308,420 bytes. Figures retain original English labels. Both editions have authored commentary; Chinese alt text and explanations describe the same material without replacing image labels. The individual-contribution link returns to the existing CV/source-based fieldbook. The figures are attributed to the team report rather than to the owner alone.

The cost–performance plot is interpreted as generated architecture/model output. Its simulated survey inputs and the need for observations are retained from the conclusion. Health-related axes in the sensitivity figure are identified as course-model measures. The gallery makes no real-world health, adoption or urban operating-performance claim. It does not publish the complete report, private Drive link, student identifiers or the third-party map elsewhere in the report.

The featured plate is visible by default; two additional figures use native disclosures. All figures have ordinary local image links without JavaScript. The existing screenshot viewer gains optional intrinsic width/height, preserving its existing Kopi defaults. A discovered colour-variable gap outside the Kopi case is fixed with theme fallbacks. Its toolbar is now sticky during long-image scrolling, retaining access to the close button.

## Start Sequence contract

This is a new game inspired by a racing-start scene, not a reproduction of a regulated race start or a benchmark against actual drivers.

- Each set contains five manually started rounds.
- Start mode has five GO signals. Decision mode shuffles three GO and two HOLD signals. Changing mode starts a fresh set.
- Five light stages are separated by 300 ms. A further randomly chosen 1,800–4,800 ms wait follows. The cue begins at an observed frame callback, not by backdating to a timer deadline.
- Responding before a cue produces a false start. GO responses within 2,500 ms produce a valid interval; later responses/timeouts are missed. HOLD requires 1,400 ms without a response; an earlier response is a wrong-signal result.
- Successful GO intervals alone enter median, fastest and slowest statistics. Correct HOLD results count toward correctness, with no invented response time. Failures are retained in the per-round record.
- Repeated keydown events are ignored, and a settled round cannot append a second result. Pointer input responds on primary pointer-down; Space and Enter use keydown with native follow-up activation suppressed. The semantic click path remains available to assistive technology.
- Escape, a manual stop, page hiding or window blur discards the current round. A backwards/invalid clock or observed frame gap above 1,000 ms also discards it. Neither interruption consumes a round or invents a timing result.
- Switching modes/resetting invalidates pending clipboard messages. Starting another round clears the previous copy view. The copy action exposes selectable read-only text as well as attempting the clipboard.

Times are explicitly approximate software intervals affected by the browser, display and input device. No cross-device leaderboard or reaction-ability ranking is published. GO/HOLD instructions are text as well as colour. No signal fade is added across the timing cue. The game starts only on user action; static rules and default results remain readable without scripts.

The decorative lane initially caused a real layout defect: its transformed overflow made an `overflow:hidden` arena programmatically scrollable. Focusing the response pad could scroll the arena and clip the upper lights. The arena now uses `overflow:clip`, and deliberate focus uses `preventScroll`. A browser regression assertion covers the scroll invariant.

## Validation and limits

- Production build: **88 nonempty public pages**.
- **104 static/generated-output tests** pass, including both new routes, metadata, discovery, unique headings/IDs, source dimensions, native figure links and exclusion of the private Drive URL.
- **100 `@logic` tests** pass, including six new game checks. They cover 1,000 random sequences, mode composition, delay bounds, light order, unrevealed deadlines, timeout boundaries, repeated settled inputs, interruptions, median calculations and cross-language discovery.
- The unchanged pinned Waline service runtime check is excluded from this logic selection, following the native-dependency installation problem documented in the previous batch. No service code, dependency or corresponding test is changed here.
- Formatting, lint and TypeScript checks pass. No complete automated UI suite is claimed in this environment; browser tests are authored for the supported runner.
- Manual review covers source drawers, enlarged images, Escape/close, theme fallbacks, selected English/Chinese flows, game false starts, manual interruption, mode resets, the copyable record and contained layout at 390/768/2048 CSS-pixel harness widths. Observed document client/scroll pairs were 375/375, 753/753 and 2033/2033. These are layout harnesses, not physical-device tests.
- In the current cloud browser, attempts to complete timed GO/HOLD rounds triggered the explicit clock-gap guard. No valid timed score was fabricated or recorded. Complete timed sets and their feel on physical devices remain unverified. The authored UI tests include a successful GO path for a normal rendering environment.
- Full physical-phone, enlarged-text, reduced-motion and no-JavaScript browser matrices remain open. The source figures have been visually inspected, including local crops; native controls and static output provide the baseline.

Visual evidence is retained in `images/greenway53-spread.jpg` and `images/start53-modes.jpg`. Final focus checks confirmed arena scrollTop remained zero and the light rig began 65 pixels inside its border; the timed retry still triggered the clock-gap guard.

Timing implementation references were checked against MDN documentation for [`performance.now()`](https://developer.mozilla.org/en-US/docs/Web/API/Performance/now), [`requestAnimationFrame()`](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame) and the [Page Visibility API](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API). These inform timing and interruption handling; they are not empirical validation of the game.

## Next work

Continue approved source exhibitions and source-to-tool reading paths. Validate complete timed sets on real desktop/phone browsers before tuning the experience; preserve interruption protection rather than generating misleading timings. Continue the existing account service-scope/filing work as a separate track, and broaden native no-script, enlarged-text and reduced-motion checks when a supported full UI runner is available.

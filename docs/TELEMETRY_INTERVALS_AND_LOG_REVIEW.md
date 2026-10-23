# Telemetry intervals and log review — 23 October 2026

## Scope

PR #48 is merged at `ddf993aa16e26`. This batch deepens the existing F1 comparison and Gaming profile. No race result, personal achievement, fishing progress or historical source snapshot is changed. The existing routes retain their discussion and saved-reading identities.

### F1 interval analysis

Open `/formula-1/telemetry` (or `/zh/formula-1/telemetry`), then the native **Interval analysis / 区间分析** disclosure below the time cursor/readouts. The same component is available in the Formula 1 pillar’s spoiler-protected race-data studio. Both included and on-demand historical comparisons use it; no additional remote request is needed for analysis.

- Select the whole lap or S1–S3, then integer start/end percentages of that lap/sector’s time. Full, first-half, second-half and reset controls are provided. Each driver uses their own timing boundaries; this is not track-distance alignment.
- Edits remain pending until applied. Invalid/inverted bounds retain the last applied results. Quick presets use the selected scope. Changing compared laps resets the interval through the existing comparison key.
- Two cards show the exact elapsed-time bounds, covered/uncovered seconds, coverage percentage, time-weighted speed and throttle, throttle ≥99%, brake-on and throttle ≤1% with brake off. State percentages use **covered time**, not full selected duration.
- Brake runs remain in native folded content, with buttons seeking the original sample in the existing replay. Seeking pauses playback and focuses its heading. It preserves reduced-motion and manual inspection behaviour.
- A second disclosure explains the calculation and lists every uncovered interval. CSV exports include metadata, two summary rows where timing is valid, every held interval and every uncovered interval, with driver, lap, source start time, selection and units. Spreadsheet formula prefixes remain inert through the existing CSV helper.

## Calculation contract

`lib/telemetry-window.ts` performs explicitly labelled left-hold quadrature. A valid recorded value is held until the next recorded timestamp, clipped to the selected boundaries. The entire intervening interval is excluded when the gap exceeds two seconds. There is no extrapolation before the first or after the last sample. Invalid signal rows exclude their outgoing interval; invalid/non-monotonic timestamps or incomplete sector timing make that lap unavailable. Values used for a clipped interval can originate just before its start; the CSV and seek button retain the original observation time.

Weighted mean = sum(value × covered interval duration) / covered duration. State duration uses the same covered intervals. Zero coverage yields null means and an unavailable state-percentage display, not a zero-speed claim. Missing intervals partition the remaining selected time. Consecutive brake-on intervals are merged only when adjacent; gaps and off intervals split runs. These runs estimate recorded signal persistence, not exact braking onset/release or numbered track braking zones. Throttle and brake can overlap.

The provider’s official [Car data documentation](https://openf1.org/docs/) defines speed in km/h and brake as on/off (0/100); field definitions were checked on 23 October 2026. The two-second gap policy and ≥99%/≤1% thresholds are this site’s stated analysis choices. The source snapshot dates remain visible in the containing pages. A change in estimated average speed or signal duration is not treated as a causal explanation of lap time.

## Gaming content

`/gaming#raid-review-guide` and its Chinese equivalent add four present-day review steps inside the existing raiding profile:

1. Match encounter, difficulty, job, patch and fight-duration context.
2. Choose one specific movement, burst or recovery window.
3. Read the mechanic, position and party plan beside the timeline.
4. Take one observable adjustment into the next pull and record what else changed.

Links connect the approved merged FFLogs profile, the raid-preparation desk and the next-pull field note. This is a proposed review practice, not a new account of a particular run. Existing job history, parse claims and fishing dates are unchanged. English and Chinese are separately written. Directory copy and both telemetry metadata descriptions now cover the new capabilities.

## Recovery and validation

Workspace maintenance removed the earlier checkout. Source and public assets were recovered against the merged tree, with Git blob identities checked. Four missing non-runtime binaries (two owner-only brand assets and two old QA screenshots) retain their original index identities. The recovered tree matched `ea1768e172c6e375dff226806af6f0b2c957402e` before edits. No dependency versions or lockfiles are changed. A pinned isolated SQLite fixture and its native dependency were restored for the existing account adapter regression; these are local test inputs only.

The final fresh production export generates 82 targets. TypeScript, ESLint, formatting and 97 applicable static/Node checks pass. Ninety browser-free logic/service checks pass across the complete run and a focused rerun of the isolated account adapter test after fixture dependencies were restored. One unchanged owner-only brand packaging assertion is excluded because its two private binary inputs remain unavailable; their Git identities are retained and public output boundaries are checked separately. The interval logic tests use hand-calculated irregular-spacing fixtures, clipped boundaries, gaps at and above the limit, absent tails, invalid channels/timing, conservation of covered plus missing time, source-observation identity, and CSV denominator checks. Existing source data is not altered to make those checks pass.

Public account hosting/mail activation remains pending the existing service configuration. This batch does not provision paid services, activate public accounts or change local storage schemas.


Actual supported Chrome checks cover Chinese invalid-input retention, S2 first-half selection, source-sample seeking, paused replay and heading focus; English S3 second-half selection; and a verified reset to whole-lap 0–100% after changing the included race. Both the pillar studio and the dedicated explorer were inspected. Six viewport/theme samples pass without document overflow: zh/light pillar and en/dark explorer at 390 CSS pixels; zh/dark explorer and en/light pillar at 768; en/dark pillar and zh/light explorer at 2048. Gaming’s four steps and all three continuation links were checked in Chinese at 390 and English at 2048. This is not a complete real-device, enlarged-text/browser-zoom, theme or print matrix. The full automated UI suite was not run.

The browser download bridge twice reported failure to retrieve the CSV, including after a fresh browser connection. Actual saved download bytes are therefore unverified. The CSV generator and its complete column/identity/denominator/evidence structure pass independent logic checks. No product code was changed to compensate for the bridge failure.

`images/telemetry49-interval-results.jpg` is an actual Chinese/light desktop browser capture of S2 0–50% results, retained as internal QA rather than a public runtime asset.

Screenshot dimensions: 1348 × 926.

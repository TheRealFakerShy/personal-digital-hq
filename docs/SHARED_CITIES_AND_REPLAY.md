# Shared cities, historical replay and the Kopi process archive

## Scope

Production baseline: PR28, main 82907b8669f84e9b38cdc4c04bddc87b52b1ddac. This batch keeps the Next.js static export and Tencent EdgeOne deployment. No paid feeds, new application dependencies, API credentials or backend were introduced.

## City comparisons

The observatory can create a versioned URL fragment containing a pair of cities, a metric and an hour index (0–23). Familiar cities use canonical IDs. Global cities carry bounded names, representative coordinates, a validated IANA time zone and optional country/region. The fragment excludes forecast values, retrieval times, owner context and navigation targets. It is a setup link, not an archival data export: the recipient updates forecasts explicitly.

A recipient opens the comparison locally, without geocoding or forecast requests. Unknown cities get empty data with an explicit unloaded state. Existing saved cities retain the dated fallback. Hash/history changes apply validated state; malformed or oversized input preserves the current comparison. Restoring the default pair clears the comparison fragment. The share panel offers Chinese/English links and a selectable field when clipboard access is unavailable. Names render as text, and URLs cannot inject custom links into city cards.

## Historical lap playback

The replay uses already loaded OpenF1 historical samples in both the F1 data studio and the lap explorer. Both selected laps are aligned at their own lap start; the progress bars represent elapsed lap time, not track position. All four channels (speed, throttle, brake state and gear) appear together. Nearest-sample and missing-data behavior matches the existing chart; finished laps stop showing telemetry values.

Playback is explicit, at 0.5×, 1×, 2× or 4×. It stops at the end, on manual timeline/sector inspection, when the page becomes hidden, and when reduced motion is enabled. Becoming visible or restoring motion does not resume it. Changing the comparison remounts the player and cancels the previous animation frame. Manual five-second steps, sector jumps and the existing timeline remain available with reduced motion. Playback makes no network requests. No GPS animation, inferred race positions, or real-time racing claims are added.

## Process and editorial content

The Kopi case adds a four-stage archive: original material, personal V0 branch, collective submission and retrospective reflection. It is fully readable without JavaScript and when printed; interactive buttons show one stage at a time. Links connect each stage to the existing brief, contribution record, screens and lessons. The reading guide and global search expose the new section; global search also links to the lap replay.

Source grounding: existing submitted prototype, project contribution/version descriptions and the owner's later approved problem-solving reflection. The embedded prototype CSV was parsed directly: 3,024 records, 22 fields, 42 outlets, 12 weeks, six product rows per outlet-week. These are synthetic academic records. Original 504×15 material, personal branch, group submission and subsequent interpretation remain distinct. No factory-assignment material or private social handles were published.

The design field note gains two bilingual passages about city-name ambiguity and what a useful comparison link should preserve. All new instructions, labels, controls, feedback and narrative were edited as native Chinese and compared against English meaning. Existing original CV and submitted prototype bytes are unchanged.

## Validation

- Production build (56 static pages), lint, typecheck, formatting and 44 static checks pass.
- Fourteen new browser cases cover share codecs, invalid payloads, clipboard fallback, global-city restoration without feed requests, history, playback arithmetic, speed/sector/end behavior, visibility, reduced motion, changing comparisons, keyboard stages, no-script reading and responsive layout.
- Full browser regression uses Chromium 153, matching the current Playwright runtime. Final execution counts and any rerun details are recorded in the PR. An older local test browser had media-query event incompatibilities; it is not used for final results.
- Twenty-four combinations of new regions, languages, light/dark themes and phone/desktop views were inspected. No runtime errors or below-threshold text contrast were found; 390/768/1440px layout tests also include enlarged text.
- The original CV and prototype remain byte-identical to the production baseline. Changed source files are checked against the Git blob IDs uploaded for the PR.

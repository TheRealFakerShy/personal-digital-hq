# Echo Atlas — 4 December 2026

Echo Atlas is an original exploration game inside Gaming. Visitors survey a fictional sea, recover three signals and return to the far dock. A voyage can become a replay, a shared experiment or an exported chart.

## Review locations

| Surface | Path |
| --- | --- |
| English game | `/gaming/echo-atlas#echo-console` |
| Chinese game | `/zh/gaming/echo-atlas#echo-console` |
| Six expedition briefs | `/gaming/echo-atlas#echo-expeditions` and Chinese counterpart |
| New entrances | `/#echo-atlas-feature`, `/explore#echo-atlas-feature`, `/gaming#echo-atlas-feature`, `/life#echo-atlas-feature`, and Chinese counterparts |
| Original design note | `/life/notes/as-the-chart-lights-up` and Chinese counterpart |
| Updated current snapshot | `/now`, `/zh/now`, and the Home snapshot |
| Full charts and shortest continuous tours | `/api/echo-atlas.json` |

## Game and persistence

- A versioned deterministic generator creates a connected 19×13 channel network with a closed border, a home dock, a finish dock and three separated signals. All six authored expeditions, UTC-date daily charts and custom seeds use the same rules. Custom seeds accept 1–32 lowercase letters, digits and hyphens.
- One orthogonal move costs one supply. Ordinary vision reveals the vessel and four immediate neighbours. Sonar costs two supplies, uses one of six charges and reveals a Manhattan-radius-four diamond without shore occlusion. Reference tour length plus 36 supplies gives the initial allowance.
- Rescue returns to the home dock and refills supplies and sonar while retaining surveyed cells and recovered signals. It adds a 100-point score cost. Route drawings break at nonadjacent rescue transfers instead of drawing an invented continuous passage.
- Route plotting searches only surveyed channel cells. Optional autopilot follows the resulting route one action at a time and stops for invalid actions or completion. Keyboard controls can take over. Hidden tabs suspend movement and playback.
- Completion requires all three signals and the finish dock. The debrief then reveals the complete map and offers the exact shortest continuous, fully informed tour as a dashed reference. Scores start at 1000 and subtract four per move beyond that reference, 12 per sonar pulse and 100 per rescue, with a zero floor. The reference excludes exploration and rescue transfers.
- The log reconstructs each frame's original survey information. It supports playback, scrubbing, undo and branching from an earlier record. Logs are bounded to 1000 accepted actions; invalid movement or extra actions after completion are rejected during import.
- Voyage codes carry the seed and every accepted action. Share links also carry the selected replay frame and work across languages. Continuing from a shared link updates the current URL, so refresh retains the new voyage rather than reopening the original shared prefix.
- Current progress and six expedition best scores are automatically saved in the current browser. A storage failure provides an explicit link/JSON alternative. Records are separate from account sync and the encrypted workspace scopes.
- JSON restores a complete voyage and replay frame. CSV contains one row per frame, including resources, recovered signals, charted count, moves, scans and rescues. SVG and 1376×1240 PNG export the displayed survey and voyage trace; after completion the chart export includes the revealed full terrain.
- Native fullscreen provides a compact mobile bridge with the map, resource counts and touch controls visible together. Exiting fullscreen restores the full page. Unsupported browsers retain the ordinary page controls and a clear fallback message. The decorative sweep and scan highlight respect site/system reduced motion.

## Content and discovery

The bilingual page includes six independently written expedition briefs, concrete questions, a complete rule guide, a scoring explanation and connections to Last Signal and Network Weave. The original note “As the chart lights up” discusses information at the time of a decision and links back to the game. It joins Life, the content directory, reading identities, RSS and JSON Feed through the existing note model.

The manually reviewed current snapshot is dated 4 December 2026 and now describes Signal Garden and Echo Atlas. Home, Explore, Gaming and Life provide localized entrances; the Gaming mega menu, quick search, content directory, sitemap and discussion/reading registration also include the game. Two original localized 1200×630 social cards are reproducible with `scripts/generate-echo-cards.mjs`.

## Validation and delivery

- Production static export and TypeScript passed. The export verifier reports 246 nonempty public pages. Changed source/scripts/tests pass ESLint and diff whitespace checks.
- The model suite validates the six authored seeds plus 64 additional seeds. An independent breadth-first search across `(position, collected-signals)` confirms the exact reference minimum for all 70 charts. It also verifies connectivity, borders, deterministic regeneration and a complete legal winning replay.
- Separate checks cover sonar footprints and resource limits, immutable prior frames, rescue preservation, terminal completion, score arithmetic, fog-constrained route planning, malformed/bounded codes, UTC day transitions, CSV rows and spoiler-safe SVG output. Static integration checks cover both game editions, the new note, feeds, all eight entrances, share metadata and the genuine JSON dataset.
- The broad static run contains 507 tests. It passed 503, skipped three and identified one existing exact-prose assertion after a draft Now heading change. The original heading was retained with the new descriptive content; the final targeted model, route and feed run passed all 30 tests, including the affected assertion. The local Kopi input materialization uses its exact Git line endings, and the installed Python path is supplied for RSS parsing; neither adjustment contributes tracked source changes.
- Browser coverage includes sonar, keyboard movement, undo, rescue, surveyed autopilot, cross-language sharing, winning and best-score persistence, four actual downloads, refresh after continuing a share, historical fog, branching, custom/daily charts, malformed imports, all eight entries and JavaScript-disabled reading. Responsive checks cover six expeditions in two languages at 320, 390, 768, 1440 and 1920 pixels, including 125% phone text, both colour preferences and reduced motion. A dedicated native fullscreen test verifies that the vessel and sonar control stay in view while using mobile direction buttons.
- The final browser run passed all 46 tests: eight Echo Atlas tests, 17 homepage tests, 12 portrait/navigation tests and nine About/Now/Contact tests. This includes the mobile fullscreen check and the refresh-after-share regression.
- The repository-wide formatting script reports 51 existing PRISM newline/whitespace findings outside this change. Changed files pass diff whitespace checks.
- QA uses installed Chrome and the genuine production export through the repository's offline transport. New core gameplay, assets, storage, chart generation and exports require no cross-origin service or new dependency. Actual geographic production reach remains a post-deployment measurement.
- Local builds use `next build --webpack` because the reused dependency junction is outside Turbopack's project root. Deployment/build configuration and existing EdgeOne hosting are unchanged. Delivery follows the existing owner-review PR workflow.

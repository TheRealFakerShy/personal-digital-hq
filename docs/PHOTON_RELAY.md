# Photon Relay — 5 December 2026

Photon Relay is an original bilingual mirror puzzle game with eight authored rooms, reproducible daily/custom challenges, an editable board and a complete turn replay. A single arrangement must light every receiver at once.

## Review locations

| Surface | Path |
| --- | --- |
| English game | `/gaming/photon-relay#photon-console` |
| Chinese game | `/zh/gaming/photon-relay#photon-console` |
| Eight-room puzzle book | `/gaming/photon-relay#photon-chapters` and Chinese counterpart |
| Original note | `/life/notes/one-turn-further` and Chinese counterpart |
| Boards and computed references | `/api/photon-relay.json` |
| Current snapshot | `/now`, `/zh/now` and the Home snapshot |
| Entrances | Home, Explore, Gaming and Life in both languages |

## Rules and exact search

- The 8 × 8 board supports up to ten optical pieces, two directional sources, four receivers and 20 blockers. Objects occupy distinct cells. Mirrors have slash/backslash orientations. Splitters pass a straight branch and reflect a second branch. Targets, blockers and source cells absorb incoming beams; an outgoing source still emits normally.
- The model uses ideal discrete game rules. It does not attenuate split beams or model physical intensity, diffraction or material optics. The linked Light Studio and Wave Observatory provide different, explicitly described experiments.
- Tracing first builds a reachable directed-state graph. A state includes the cell and direction, so at most 256 states are visited. Repeated states from merging branches do not imply a loop. A separate active/completed DFS marks actual directed cycles, while other branches continue to contribute lit receivers.
- The solver checks all `2^N` orientation masks, at most 1,024. The minimum number of toggles from an opening or current mask is the smallest Hamming distance to a winning mask. Hint ties are deterministic. A hint highlights one piece on a shortest continuation; requesting it marks the entire run guided.
- Authored opening minima are 1, 2, 4, 1, 2, 1, 4 and 5 turns. Their winning-arrangement counts are 1, 1, 1, 2, 1, 8, 1 and 2. Multiple arrangements can differ on pieces that do not affect the successful route. A loop may coexist with a winning arrangement if all targets are still reached.

## Play, editing and persistence

Clicking an optical piece toggles its orientation. The board uses real buttons with row/column/type/orientation accessible names, a roving tab stop, arrow-key navigation, Home/End and native Enter/Space activation. Native fullscreen keeps the board, target/turn counts, hint controls and turn undo together. Unsupported fullscreen leaves the ordinary board available with an explanation.

Turn logs are bounded to 200 actions. Scrubbing reconstructs the selected mask; acting at an earlier frame truncates the unused suffix and creates a branch. Explicit replay advances one logged turn every 600 ms, suspends in hidden tabs and stops for system/site reduced motion or at the log end. Decorative beam travel occurs only while replay is active and has CSS reduced-motion fallbacks.

The editor replaces a cell with a mirror, splitter, blocker, receiver, directional source or empty space. It uses the current orientations as a new opening and clears the turn log. Removing a piece compresses its mask bit while retaining every other piece's orientation. Layout undo/redo retains up to 24 previous sessions. Incomplete and unsolvable drafts remain editable/saveable/exportable; challenge sharing requires a solvable layout.

Seeded generation transforms a six-corner route, reserves both its winning path and a known failing exit, then adds two decoy pieces, blockers and a scrambled opening. This preserves a solution and an initially unsolved state. A hash-seeded xorshift generator makes the same 1–24-character lowercase/digit/hyphen seed reproducible. Daily seeds use an explicit UTC date.

Version-1 codes contain the full board, opening mask, turn log, replay frame and guided flag. Input length is capped at 1,800 characters; structural, occupancy, orientation, turn-index and frame bounds are checked before use. Invalid imports preserve the active session. Challenge links start at the original opening; replay links retain the full log and selected frame. Both work across languages.

`ronaldoli-photon-relay-v1` stores the current session, up to six named replays and up to 64 personal board records in the current browser. Unassisted and guided bests are separate; campaign completion uses unassisted records matching the exact board/opening identity. These are personal local records, not a public or tamper-resistant leaderboard. A 250 ms timer and page-hide/visibility flushes save current state and update the URL while preserving Next history state. Storage failures offer link/JSON alternatives. Records are separate from account synchronisation and encrypted workspace scopes.

## Exports, content and discovery

| Export | Contents |
| --- | --- |
| PNG | 1280 × 1600 rendering of the selected board/frame |
| SVG | Indexed optical pieces, sources, receivers, blockers, actual beam segments and result label |
| CSV | Every logged frame, including rotated piece, orientation mask, target count, loop/completion and run-assisted flag |
| Settings JSON | Supported schema version and complete restorable relay code |

The static same-origin API publishes eight original boards and actual computed minimum-turn/winning-arrangement references. It does not include a rendered move-by-move solution. The client solver remains available for explicit hints and editor verification.

The page adds eight separately written room descriptions and questions, four longer rule/design readings, export guidance and links to Light Studio and Wave Observatory. The six-paragraph bilingual note “One turn further” /《再转动一次》joins Life, RSS/JSON Feed, reading identities and search. The current dated snapshot is updated to 5 December 2026 with Photon Relay, Wave Observatory and Form Foundry, preserving the existing profile facts and headings.

Home/Explore now have five native recent-studio disclosures, with Photon Relay initially open. All four earlier studios remain accessible by mouse, keyboard and without JavaScript. Gaming/Life retain direct entrances; the directory, quick navigation, Gaming mega menu, sitemap and community paths include both editions. Eight opening-board images, an independent solved cover and two localised social cards are reproducible with `scripts/generate-photon-assets.mjs`. The cover uses a separate seeded board, preserving the campaign openings in their own illustrations.

## Validation and delivery

- Production build and TypeScript pass, with 258 verified nonempty public page exports. Changed source/scripts/tests pass ESLint and diff whitespace checks.
- The full static run contains 530 tests: 527 pass, three existing tests skip and none fail. Nine new tests use an independent recursive coordinate-vector ray tracer and independent breadth-first orientation search. They cover every authored orientation, true loops versus merged branches, absorption, exact hint minima, 66 deterministic solvable/unsolved seeds, UTC transitions, edit-mask preservation, bounded codecs/history and real CSV/SVG output.
- The post-build model/route run passes all 28 checks. The dated Now snapshot retains existing profile facts and canonical language routes.
- Browser checks exercise all eight minimum-turn solutions, immediate room switching, separate guided/clean records, editor solvability and bounds, replay branching, cross-language links, reload, seeded/daily rooms, six-version capacity and genuine PNG/SVG/CSV/JSON downloads. Winning records are queued in a microtask so a quick move to the next room cannot cancel an animation-frame record write.
- The final browser run passes all 79 checks: ten Photon Relay, eight Wave Observatory, eight Form Foundry, eight Echo Atlas, seven Signal Garden, 17 Home, 12 portrait/navigation and nine About/Now/Contact checks.
- Responsive coverage spans all eight rooms in both languages at 320, 390, 768, 1440 and 1920 pixels, including enlarged phone text, colour preferences, editor controls, reduced motion and no-script reading. Native fullscreen is checked at 390 × 844 with an actual hinted solution. Desktop hero, game board, narrow Chinese reading and localised social artwork are visually inspected.
- The repository-wide formatting checker retains 51 existing PRISM whitespace/newline findings outside this batch. No PRISM source is changed. The two hash-sensitive Kopi inputs are materialised from exact Git bytes for full static QA and restored afterwards; Python is supplied for RSS parsing. These local accommodations contribute no tracked source changes.

QA uses installed Chrome and the genuine production static export through the repository's offline transport. The local webpack build accommodates the reused dependency junction outside Turbopack's root; production configuration is unchanged. New core play, artwork, storage, datasets and exports require no added dependency, paid service or external runtime API. Geographic production reach remains a post-deployment measurement. Delivery follows the existing owner-review PR workflow.

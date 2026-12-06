# Tour Workshop / 巡回工坊

Tour Workshop adds a bilingual, editable Euclidean travelling-salesperson study at `/life/route-weaver` and `/zh/life/route-weaver`. Visitors place stops, change visiting order and inspect actual route improvements. It is an original planar position experiment in unitless drawing coordinates, with every stop visited once and a return to the departure included in every length.

## Model and algorithms

- Each scene contains 3–16 distinct visit identities, integer coordinates in `[0,1000]²`, a complete order permutation, a displayed method and one of three palettes. Different identities may share coordinates and retain a zero-length connection.
- The first identity in the manual order is the departure for all methods. Changing that departure can change a nearest-next tour, while the optimum length of the same closed problem is invariant.
- Nearest-next repeatedly takes the closest unvisited stop, resolving exact distance ties in letter order. This is the path-extension heuristic, not nearest insertion.
- 2-opt starts from that nearest-next tour. It examines two-edge replacements and reverses the intervening sequence, accepting the largest strict improvement above `1e-9` units. The log contains the initial order and each accepted order, actual closed length, saving and reversed positions. It stops when no improving exchange exists or after 256 exchanges; the interface distinguishes these endings. A local stopping point does not establish a global minimum.
- Held–Karp subset dynamic programming supplies an independent exact minimum up to 12 stops. States represent a visited subset and final identity, excluding the fixed departure; the result includes the final return. Above 12 stops the exact result is `null`, not an estimate presented as an optimum.
- Analysis uses a bounded eight-entry geometry/order cache. Changing palette or displayed method does not repeat subset calculation. All mutations replace arrays rather than changing cached data.
- World Y points upward. All versions share a fixed world-to-screen projection, so an edited point cannot cause the pinned comparison to rescale.

This model measures straight-line planar distances. Roads, obstacles, travel time, traffic, time windows and vehicle capacities are outside its objective.

## Interaction and records

Pointer dragging edits a point as one undoable gesture. Nearest-marker hit detection uses a 48 CSS-pixel target even on a scaled phone drawing, with canvas touch panning disabled while pinch zoom remains available. Focused SVG stop controls support arrows (5 units) and Shift + arrows (25); numeric coordinates and a stop selector provide another complete editing route, including overlapping stops. Visitors can add/remove stops, change departure and reorder visits with labelled buttons. Undo/redo retain 24 edits.

The displayed methods are manual, nearest-next, final 2-opt and exact. A replay can show actual intermediate 2-opt orders without moving the stops. Playback is explicit, stops at the final step, pauses on hidden documents and respects reduced-motion preferences. Single-step inspection remains available with reduced motion.

Pinning freezes the currently displayed coordinates and order as a manual reference, including an intermediate replay step. Editing the current scene does not recalculate that reference. Restoring brings back the pinned coordinates and order.

Version-one session codes contain complete current/reference scenes. Validation checks bounded coordinates, integer methods/palettes, exact-solver capacity and complete identity permutations, with an 1800-character code limit. Invalid imports retain current work. Complete session links cross languages.

Four named versions and the last session stay in `ronaldoli-tour-workshop-v1` in the current browser. URL session > explicit study > local session > default. A 250 ms persistence loop plus page-hide handling saves work; failed storage writes offer link/export alternatives. Replay position is ephemeral and is not part of the settings or browser versions. The default is the two-cluster study with night palette, allowing both real exchanges and a nonzero exact comparison immediately.

## Five export actions

| Action | Contents |
| --- | --- |
| PNG | The displayed route and pinned comparison, 1600 × 1240 pixels |
| SVG | Same visible frame, editable vector paths, labels and measured closed length, 800 × 620 |
| Tour CSV | Final manual/nearest/2-opt/exact routes for current and reference, actual leg endpoints, distance and cumulative distance, including each return edge |
| Exchange CSV | Initial nearest-next route plus every accepted reversal, order, total and saving |
| Settings JSON | Strict versioned current/reference session for another editing session |

Image exports retain the selected replay frame. Tour CSV retains method-final routes; settings retain the complete editable scene. These scopes are explained beside the export buttons. User-provided version names never enter SVG markup. Exports use only bounded numeric coordinates and fixed identity labels.

## Content and integration

Eight original cases: crossed postcard, two neighbourhoods, uneven ring, parallel rows, central detour, twelve-stop desk, sixteen dispatches and shared address. Each has independently written English/Chinese descriptions, an open question and a reproducible numerical illustration. Portraits compare the manual order with 2-opt; the cover uses the actual default geometry. `scripts/generate-tour-assets.mjs` creates eight WebP portraits, a cover and two localised social cards from the numerical model. Artwork removes the downloadable SVG footer before cropping, and uses system fonts.

Four readings explain the closing leg, exchanges, local versus global stopping and stable-scale comparison. Two original six-paragraph bilingual Life notes join existing feeds, comments and reading markers:

- `the-way-back-counts` /《返程也算在里面》
- `one-exchange-at-a-time` /《一次，换两段线》

The homepage and Explore receive a new featured tour entrance above the existing eight native studio choices, preserving their ordering and disclosure semantics. Life/Gaming, directory, quick navigation, Life mega menu, sitemap and community identities include the new editions. Now updates its building thread while keeping its 6 December 2026 date and all unrelated profile facts.

`/api/route-weaver.json` is a visible same-origin download with the eight original fields, validated scenes, actual method orders/distances and full exchange histories. Exact results over capacity remain null. Page metadata includes canonical/language routes and localised artwork.

The further-reading link points to Frieze and Pegden's primary paper on nearest-neighbour heuristics. The interface and notes explain our own numerical experiment; they do not attribute a personal incident or empirical travel result to the owner.

## Validation

- Production webpack build and TypeScript pass; 282 nonempty public page exports verified. The local webpack choice accommodates the existing dependency junction; deployment configuration is unchanged.
- Complete static suite: 573 checks, 570 passed, three existing skips, zero failures. The hash-sensitive Kopi files were temporarily materialised from Git bytes and restored after checking. Installed Python parses RSS. No PRISM application code is changed.
- Eleven new model/export checks include an independent exhaustive-permutation oracle over 30 deterministic fields (3–8 points), exact departure invariance, nearest-neighbour departure sensitivity, actual section reversals and strict descent, final local optimality, visit permutations, 12/16-stop limits, zero-distance visits, bounded codecs, deletion remapping, projection inversion, raw CSV legs/returns, replay histories and actual production pages/API/artwork.
- The new browser checks exercise actual SVG paths, displayed distance and exact minimum, pointer/keyboard/numeric editing, one-drag undo, manual order/departure, add/remove, real replay paths, frozen references, play/pause/hidden/reduced motion, five downloaded files, language/session transfer, persistence and malformed imports. A real Chrome touch-event sequence additionally checks grabbing outside a phone-sized marker, dragging it and undoing the whole gesture.
- The browser checks both languages and both actual colour themes at 320/390/768/1440/1920 pixels (20 combinations), enlarging narrow-screen text to 125%, with no page overflow. No-script reading exposes all eight cases and the original studio entrances.
- Desktop hero, paired workbench, enlarged Chinese mobile controls, a note and localised social artwork are visually reviewed. The cropped export-footer issue found during that review is corrected in the asset generator.

- Broader browser regression: 121/121 pass across the new workshop, all eight previous studios, Home, portrait/navigation and profile pages. After the final mobile hit-target change, a fresh production build and all 11 workshop browser checks pass again, including the real touch sequence. These runs overlap; they are not presented as 132 distinct tests.
- Changed-source ESLint and diff whitespace checks pass. The global format checker retains 51 existing PRISM whitespace/newline findings outside this batch.

No new application dependency, paid service, hosted font, runtime third-party API or deployment change is needed. Actual geographic production reach remains a post-deployment measurement. The owner reviews and merges the PR.

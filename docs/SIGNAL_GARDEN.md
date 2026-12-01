# Signal Garden — 2 December 2026

Visitors can now draw a starting pattern, evolve it, compare two rule sets and keep the result as an artwork or a reusable seed. The bilingual workspace extends Life's creative tools and connects the site's systems interests with generative art.

## Review locations

| Surface | Route |
| --- | --- |
| English workspace | `/life/signal-garden#garden-console` |
| Chinese workspace | `/zh/life/signal-garden#garden-console` |
| Six seed arrangements and experiment prompts | `/life/signal-garden#garden-specimens`, with the Chinese counterpart |
| Featured entrances | `/#signal-garden-feature`, `/explore#signal-garden-feature`, `/life#signal-garden-feature`, `/gaming#signal-garden-feature`, and Chinese counterparts |
| Seed dataset and 64-generation population summaries | `/api/signal-garden.json` |
| Discovery | Life mega menu, quick search, content directory, sitemap and shared reading/discussion identity |

## Behaviour

- A synchronous Moore-neighbourhood automaton runs on a 48-column, 32-row field. Presets include Conway's Life, HighLife, Seeds and Brian's Brain. Birth and survival counts can be edited individually, including zero. Connected opposite edges and an empty exterior are separate boundary choices.
- The six starting arrangements include crossing gliders, a classic pulsar, a HighLife seed, firing/cooling groups, a Seeds constellation and an LJL arrangement. Each has independent English and Chinese descriptions and a concrete experiment prompt. Classical patterns are identified as such; the page does not claim their invention.
- Draw with mouse or touch, plant a glider/blinker/R-pentomino/cross stamp, or use the keyboard cursor. Arrow keys move, Space/Enter plants and Delete erases. Dragging interpolates crossed cells. Completed strokes become one edit. Painting a displayed future frame branches from that frame; changing rules applies to the current seed. Twenty-four edits can be undone/redone.
- Playback, stepping and scrubbing cover generations 0–256. Branching makes any frame the next seed. Playback starts only on request, suspends advancement in hidden tabs and stops at the horizon. The decorative hero respects system and site motion preferences.
- Pin a seed as A and edit B. Both diagrams use the same generation. Population, cooling count, changed cells and exact A/B cell differences accompany a solid/dashed population chart. The first divergent generation is directly reachable. Chart labels remain HTML text at narrow widths, with theme-specific line contrast.
- Three palettes, optional grid/trails and fullscreen support provide presentation choices. SVG and 1696×1360 PNG exports contain active/cooling cells without editing aids. CSV contains 257 data rows and optional A/B comparison columns.
- Share links carry both seeds, rules, boundary settings, generation and palette. A dedicated language continuation preserves the experiment. Invalid codes fall back safely. Up to six named current-frame seeds can be saved explicitly in the current browser. This collection is separate from account sync and the encrypted workspace scopes.
- RLE import accepts bounded two-state B/S and three-state Generations patterns, centres smaller patterns, retains the boundary setting and rejects malformed or oversized expansions. Full-field exports round-trip cells and rules. The interface explains that importing a frame starts a new generation 0.
- The same-origin static JSON dataset exposes all six bilingual arrangements, their complete seed states and 65 population observations each. Golly's primary documentation is linked for rule notation and RLE conventions. Runtime drawing, evolution, comparison and exports require no external service or new dependency.
- Two original 1200×630 PNG share cards are generated reproducibly with `scripts/generate-garden-cards.mjs` and registered in localized Open Graph/Twitter metadata.

## Validation

- TypeScript and a production static export passed. The export verifier counted 242 nonempty public pages. The local build used `next build --webpack` because this isolated worktree reuses dependencies through a Windows directory junction that Turbopack rejects outside its project root; no hosting/build configuration was changed.
- ESLint passed for changed source, scripts and tests. `git diff --check` passed. The repository-wide formatting script still reports existing PRISM newline/whitespace findings outside this change.
- The model checks enumerate every active-neighbour arrangement and allowed centre state for all four presets plus a custom zero-birth rule. Tests separately verify a still life, a blinker period, the pulsar's three phases, glider translation, wrap boundaries, cooling behaviour, clipped brushes, share-code rejection, complete RLE round trips, bounded import failures and export data.
- The final targeted static run passed 27 model, bilingual-route and page/discovery checks. The broader run contained 500 tests: 495 passed, three were skipped and two encountered local environment issues. Both failing test files passed after using the installed Python executable and materializing the two original Kopi inputs with their exact Git line endings. These environment adaptations add no source changes.
- Nineteen browser tests passed for the new feature and existing portrait/navigation system. The garden coverage includes drawing, undo/redo, playback/branching, A/B restoration, first-divergence navigation, custom rules, cross-language sharing, local collection reloads, invalid imports, four actual downloads, all eight bilingual entrance surfaces and JavaScript-disabled reading. The responsive sweep exercises all six specimens in both languages at 320, 390, 768, 1440 and 1920 pixels, including 125% text on narrow displays, light/dark preferences and reduced motion. It reports no document overflow or page exceptions.
- Seventeen existing homepage tests also passed: responsive content, keyboard navigation, both language editions, reduced motion, progressive no-script content and animation teardown. The final browser total is 36 passing tests.
- Browser QA uses the genuine production export and the repository's offline transport with installed Chrome. New functionality has no cross-origin dependency. Actual mainland/overseas production paths remain a post-deployment measurement.

The existing EdgeOne deployment and owner PR review workflow remain in use.

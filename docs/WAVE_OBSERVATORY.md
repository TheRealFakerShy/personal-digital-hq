# Wave Observatory — 5 December 2026

Wave Observatory is a bilingual numerical wave workbench. Visitors place pulses, draw reflecting barriers, move two probes and revisit the complete experiment through a shared replay clock. Its six authored studies cover an open pulse, reflection, two-source interference, two openings, a bounded passage and a slower circular region.

## Review locations

| Surface | Path |
| --- | --- |
| English workbench | `/life/wave-observatory#wave-console` |
| Chinese workbench | `/zh/life/wave-observatory#wave-console` |
| Six illustrated studies | `/life/wave-observatory#wave-studies` and Chinese counterpart |
| Original note | `/life/notes/when-a-wave-returns` and Chinese counterpart |
| Recipes and genuine reference readings | `/api/wave-observatory.json` |
| Entrances | Home, Explore, Life and Gaming in both languages |

## Numerical model

The 96 × 60 grid approximates a linear scalar-wave equation, `u_tt + b u_t = div(q grad(u)) + f`. Grid spacing and time step are both one model unit. Each free cell uses the arithmetic mean of adjacent `q` values for its edge flux. Time-centred damping gives `(1 + b/2) uNext = 2u - (1 - b/2) uPrevious + flux + f`. The maximum propagation speed is `0.42 × 1.2 = 0.504` cells per step, so the uniform-grid worst-case stability quantity `2c²` is below one. The slow patch uses 60% of the surrounding speed, or 36% of its squared coefficient.

The solver uses three rotating Float64 buffers, computes raw probe/peak/RMS readings at every accepted step and stops at step 480. Solid cells stay zero and adjacent free-to-solid flux is zero, producing reflecting barriers. Outer boundary values stay zero; an eight-cell band of increasing damping reduces returns from those edges. It is a damping sponge, not an exact open boundary. RMS uses the non-solid cells, including the outer grid values.

Periodic sources use a sinusoidal drive. Pulse sources use a bounded Ricker-shaped forcing packet. Up to eight additional pulses carry an explicit start step; they regenerate at that step when a replay is reconstructed. A row of sources provides a broad incident front in the opening and slow-patch studies. Opening widths correspond to the exact selected number of free cells.

The [finite-difference wave-equation reference](https://hplgit.github.io/fdm-book/doc/pub/book/html/._fdm-book008.html) informed the discretisation and stability check. This implementation is an original bounded model in cells, steps and arbitrary displacement units. It does not assign material-specific sound speeds, ocean-wave heights or calibrated physical energy. Short wavelengths are resolved by fewer samples and have greater numerical dispersion.

## Interaction and replay

- A stroke interpolates between pointer samples, allowing continuous extra barriers. Starting on an extra barrier erases that stroke. Each stroke is one undoable edit. Extra barriers are bounded to 128 distinct interior cells. Barrier changes restart at step 0 so the complete history uses one geometry.
- Clicking places a pulse or either probe. Focused arrow keys move a grid cursor; Enter/Space applies the selected tool. Probes and pulses require an open cell. Moving a probe recomputes its entire history at the new position. Both traces use a shared vertical scale.
- Recipe changes and pulse/probe/barrier edits have bounded 24-entry undo/redo. Rewind, single-step, reverse-step and scrubbing regenerate the same deterministic history. Playback advances two, four or eight model steps every 50 ms; it is explicit, pauses advances in hidden tabs and stops under system/site reduced motion or at the horizon.
- Palette, gain and signed/squared display choices do not alter the calculation. The Canvas preview interpolates the sampled colour raster, then draws barriers, source markers, probe labels and the grid sharply. A WeakMap associates small raster canvases with their owning output canvases. SVG exports retain discrete cell colours. Squared displacement is labelled separately from total wave energy.
- Numerical results are computed in an animation-frame effect. Seeking backwards reconstructs the solver; forward playback advances the existing buffers. Export buttons wait until the computed recipe and step match the requested scene. Captured field/trace snapshots remain unchanged after the solver advances.

## Saving and exports

Version-1 experiment codes contain the full recipe, custom barriers, timed pulses, probe positions, current step and every display choice. Input is limited to 1,500 characters and all numeric, array, step and interior-grid bounds are validated before simulation. Versioned settings JSON restores the same code. Invalid imports preserve the current experiment.

The current scene and six named versions are automatically saved to `ronaldoli-wave-observatory-v1` in the current browser. A 250 ms timer flushes the latest scene even during continuous playback; visibility/page-hide events also flush pending work. A storage failure gives a link/JSON alternative. Settings links work across languages. History updates preserve Next navigation state and replace the original shared frame after continued editing. These local records are separate from account synchronisation and the encrypted workspace.

| Export | Contents |
| --- | --- |
| PNG | 960 × 600 smooth field preview, sharp barriers, sources and probes; no editing cursor |
| SVG | Complete discrete colour grid, barriers, source/probe markers, slow-patch outline and step label |
| CSV | One row per step from zero to the selected step: both raw probes, peak and field RMS displacement |
| Field JSON | Settings code, dimensions, every displacement, solid mask, squared-speed coefficients and complete trace |
| Settings JSON | Supported schema version and bounded experiment code |

The same-origin static API publishes the six recipes and actual solver-derived reference readings/CSV traces, with model units explicitly identified.

## Content and integration

Six independent study descriptions include concrete inspection questions and reproducible field illustrations. Four longer readings explain superposition, paths and barriers, probe history, and the distinction between experimental conditions and display choices. The new six-paragraph bilingual note “When a wave returns” /《一阵波返回的时候》joins Life, feeds, reading identities and search. Connections lead into Light Studio and Form Foundry; no new personal achievement or private incident is asserted.

Home/Explore now offer four native recent-studio disclosures, with Wave Observatory initially open and all three earlier studios preserved. Life/Gaming also have direct entrances. The community, sitemap, Life mega menu, content directory and quick navigation include both editions. Six local field WebPs and two 1200 × 630 social cards are reproducible with `scripts/generate-wave-assets.mjs`; their colour interpolation changes the presentation of genuine model output.

## Validation and delivery

- Production build and TypeScript pass; 254 nonempty public page exports are verified. Changed source/scripts/tests pass ESLint and diff whitespace checks.
- The full static run contains 521 tests: 518 pass, three existing tests skip and none fail. Eight new tests include an independently derived exact discrete sine mode over 120 steps, an independent undirected-edge divergence assembly, all six studies at both parameter extremes through step 480, deterministic chunked replay and immutable snapshots.
- The model checks also verify source superposition, numerical causality, exact opening widths, the slow-medium ratio, bounded codes, raw CSV/field consistency, display independence and bilingual production/API integration.
- Browser coverage includes actual coloured canvas pixels, continuous pointer strokes, keyboard pulses/probes, complete recomputed histories, undo/redo, both-language sharing and reload, named-version capacity, malformed imports, five genuine downloads, playback and reduced motion. Continuous-play persistence and refresh are explicitly exercised after the periodic-saving improvement.
- The final 60-test browser run passes completely: eight Wave Observatory, eight Form Foundry, eight Echo Atlas, seven Signal Garden, 17 Home and 12 portrait/navigation checks. Echo's responsive assertions wait for settled layout after media/font changes. The final post-build model/route run also passes all 27 checks.
- Responsive checks cover six studies in both languages at 320, 390, 768, 1440 and 1920 pixels, with 125% phone text, light/dark preferences, keyboard operation and no-script reading. Desktop hero, field/probe workbench, narrow Chinese reading and Chinese social artwork were visually inspected.
- The repository formatting checker retains 51 existing PRISM whitespace/newline findings outside this batch. No PRISM source is changed. Kopi's two hash-sensitive inputs are temporarily materialised with their exact Git line endings for the full static run and restored afterwards; the installed Python path is supplied for RSS parsing. These QA accommodations contribute no tracked source changes.

QA uses installed Chrome, the actual production static export and the repository's offline transport. Local builds use webpack because the reused dependency junction is outside Turbopack's root; production configuration is unchanged.

All new core functions, artwork and datasets are same-origin and require no added dependency, paid resource or external runtime API. Geographic production reach remains to be checked after deployment. Delivery follows the existing owner-review pull-request workflow.

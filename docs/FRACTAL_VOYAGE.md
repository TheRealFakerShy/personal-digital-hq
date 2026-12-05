# Fractal Voyage — 6 December 2026

Fractal Voyage is an original bilingual complex-plane studio. Picking a Mandelbrot parameter redraws a linked filled Julia portrait; picking a Julia starting point opens its actual iteration sequence. Eight illustrated waypoints, four readings and two original Life notes give the experiment a substantial reading layer.

## Review locations

| Surface | Path |
| --- | --- |
| English studio | `/life/fractal-voyage#fractal-console` |
| Chinese studio | `/zh/life/fractal-voyage#fractal-console` |
| Eight illustrated waypoints | `#fractal-waypoints` on either edition |
| Original notes | `/life/notes/change-the-starting-point`, `/life/notes/not-yet-escaped` and Chinese counterparts |
| Same-origin computed dataset | `/api/fractal-voyage.json` |
| Discovery | Home, Explore, Life, Gaming, directory, quick navigation, Life mega menu and sitemap |
| Dated snapshot | `/now`, `/zh/now` and Home |

## Model and interpretation

Both planes use `z(n+1) = z(n)^2 + c`. Mandelbrot samples start at zero and vary c, with escape radius 2. Julia samples vary the initial z while holding c fixed; their conservative radius is `max(2, |c|+1)`. The latter avoids falsely rejecting bounded fixed points outside radius 2 for supported complex parameters. The notebook uses the same Julia radius, tests its initial point, records up to 32 steps and stops at the first observed escape.

Finite rendering budgets are 64, 128, 256, 512 and 768 iterations. Strict analytic cardioid/period-two interior tests accelerate the parameter map; the c=0 Julia unit disk has an exact shortcut. Other dark samples mean no observed escape within the selected budget. The reading distinguishes a filled Julia set from its boundary, explains why budget and resolution answer different questions, and keeps finite observations separate from proofs of membership. Primary further-reading links point to MathWorld's Mandelbrot and Julia entries.

Views have independent complex centres and horizontal spans. Both use a 4:3 window, positive imaginary coordinates upward and pixel-centre sampling. Centres stay within ±3, spans within 0.000002–6, c components within ±2 and initial z components within ±3. This is bounded double-precision exploration, with no arbitrary-precision deep zoom claim. Image sizes are 256×192, 480×360 and 800×600 per plane. Four cyclic palettes can use smooth escape indices or discrete counts; colour changes preserve numerical classifications.

## Interaction and rendering

Each plane supports pointer picking, drag panning, anchored double-click zoom, Shift double-click zoom out, keyboard arrows, +/- and centre selection with Enter/Space. Single-click selection is deferred briefly so a double-click zoom can cancel the pick and retain the parameter. Pending picks cancel when coordinates/render settings change or the viewport unmounts; orbit-frame changes leave a deliberate pick available during playback. A pan clamped to the same centre clears its temporary image offset without waiting for a redundant redraw. Numeric c/z inputs and a separate exact-view editor provide keyboard alternatives. The crosshair is separate from the raw image and does not trigger recomputation. Undo/redo keeps 24 scene edits. Orbit stepping/scrubbing updates the notebook and marker without regenerating either image. Explicit playback advances every 220 ms, pauses in hidden tabs, stops at the end and respects system/site reduced motion.

Each mounted plane owns one bundled same-origin module Worker. Requests have monotonically increasing identifiers, the worker cooperatively yields after four rows, and newer requests/cancellation invalidate older jobs. The main thread accepts only the current request. Terminating the viewport releases its worker. Worker construction, loading or runtime failure switches to row-chunked main-thread computation with event-loop yields and identical cancellation checks. Neither path adds a dependency or runtime external service.

The UI keeps the last complete image while rendering, reports progress and disables point selection until that plane is current. Paired PNG download requires both completed images to match the current scene keys. Parameter picking changes Julia's image key; z selection and orbit-frame changes affect overlays/notebook only. C changes do not redraw the Mandelbrot parameter map. This keeps rapid interaction responsive and prevents an old result being exported under newer coordinates.

## Persistence and exports

Version-1 codes retain both views, c, z, budget, detail, palette, smoothing and orbit frame. Strict coordinate, discrete-option, type, payload-length and actual-orbit-frame validation occurs before restore. Invalid imports preserve the active scene. Cross-language links retain the complete code; URL scenes take precedence over waypoint and local state. URL updates preserve Next history state.

`ronaldoli-fractal-voyage-v1` keeps the current scene, six named versions and an eight-bit waypoint record in this browser. Waypoints count only after both images complete. A 250 ms save interval plus page-hide/visibility flushes persist state. Browser storage failure offers link/JSON alternatives. There is no account-sync or public-record claim.

| Export | Actual contents |
| --- | --- |
| Paired PNG | Both completed canvases, current selection markers, c, image dimensions and iteration budget; dimensions `2w+36` by `h+120` |
| Orbit SVG | 640×720 complex-plane trajectory, fitted axes, selected step, c and z |
| Orbit CSV | Initial point and up to 32 computed steps, real/imaginary components, modulus, escape flag and radius |
| Plane sample CSV | Separate 32×24 pixel-centre grids from each view; 1,536 raw samples with coordinates, escape flag/count/index and budget |
| Settings JSON | Schema version and complete restorable scene code |

The static API publishes all eight waypoint scenes, computed critical-point classifications, actual notebook orbits and Julia radii. The nine WebP images and two localised social cards are reproducible from the actual kernel with `scripts/generate-fractal-assets.mjs`.

## Content and continuity

The eight waypoints cover a whole coast, seahorse region, elephant region, two-cycle, satellite, upper branch, rabbit and fine border. Each has its own bilingual introduction and exploration question. Four longer readings explain parameter versus initial state, finite stopping conditions, filled sets/boundaries and preserving coordinates with images.

Two six-paragraph original bilingual notes, “Change the starting point” /《换一个起点》and “Not yet escaped” /《还没有逃逸》, join the shared Life-note system, feeds, search, comments/reading identities and related links. They discuss the new experiment without inventing personal incidents or achievements. Now is dated 6 December 2026 and describes Fractal Voyage, Photon Relay and Wave Observatory while preserving existing profile facts.

Home/Explore now have six native studio disclosures with Fractal Voyage initially open. The previous five experiences remain available through native controls, including no-script browsing. Life/Gaming also retain direct entrances. Both language routes, accessible controls, metadata, community identity, directory, sitemap, quick links and mega-menu discovery are registered.

## Validation and delivery

Ten new core tests cover known critical orbits, a safe-radius bounded Julia fixed point, an independent polar-complex oracle over both planes, early-escape invariance, transforms/anchored zoom, partitioned pixel rendering, key relevance, orbit recurrence, bounded codecs, real exports and production integration. Browser tests exercise actual worker chunks/pixel values and disposal, forced cooperative fallback, cancellation, keyboard/pointer editing, orbit playback, reduced motion, all five downloads, language/reload persistence, invalid data, six-version capacity, all eight visits and no-script reading.

Production QA uses the real static export and installed Chrome through the existing offline transport. A local webpack build accommodates the reused dependency junction outside Turbopack's root; deployment configuration is unchanged. Core interaction, artwork, datasets and exports add no paid API or external runtime dependency. Domestic/international production reach remains a geographic measurement after deployment. Delivery follows the existing owner-review PR workflow.

- The complete static run contains 540 tests: 537 pass, three existing tests skip and none fail. The post-build core/route run passes all 29 checks.
- Production export verifies 264 nonempty public page documents. TypeScript, changed-source ESLint and diff whitespace checks pass.
- Responsive checks cover both languages and colour themes at 320, 390, 768, 1440 and 1920 pixels, with enlarged phone text. All 20 page-width combinations have no horizontal overflow. Desktop hero, completed dual-plane console, narrow Chinese reading and localised social artwork are visually inspected.
- Browser coverage totals 90 passing checks: eleven Fractal Voyage, ten Photon Relay, eight Wave Observatory, eight Form Foundry, eight Echo Atlas, seven Signal Garden, 17 Home, 12 portrait/navigation and nine profile-page checks. The final interaction checks also cover pick-versus-double-click behaviour, selecting while an orbit plays and panning against a coordinate bound.
- The repository-wide formatting checker retains 51 existing PRISM whitespace/newline findings outside this batch. No PRISM source is changed. Two hash-sensitive Kopi inputs are materialised from exact Git bytes for full static QA and restored afterwards; Python is supplied for RSS parsing. These local accommodations create no tracked source changes.

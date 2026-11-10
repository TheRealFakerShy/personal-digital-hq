# Orbit Studio

Routes: `/life/orbit-studio` and `/zh/life/orbit-studio`.

This original creative tool adds a mathematical drawing medium alongside Edition Atelier and Sound Room. Visitors can change two rotating vectors, inspect the pen's movement, compare artwork and keep both images and editable settings. The presets are authored parameter studies; they make no claim about the owner's historical artwork or personal experiences.

## Geometry

The first vector has unit length. The second has relative length `r = radius / 100` and starting angle `φ = phase × π / 180`:

```
x(t) = cos(pt) + r cos(qt + φ)
y(t) = sin(pt) + r sin(qt + φ)
```

`p` is an integer 1–8; `q` is an integer −12–12. A negative frequency reverses direction; zero holds the second vector's direction fixed in world coordinates. These are independent frequencies, rather than a physical rolling-circle constraint. The screen flips y so the diagram retains mathematical positive-up coordinates.

With nonzero `r`, a repeat interval is `2π / gcd(p, |q|)`. With `r = 0`, use `2π / p`. Equal-frequency vectors form a circle with radius `sqrt(1 + r² + 2r cos φ)`; equal unit vectors at 180° cancel to a stationary point. That case is explicitly rendered as a dot, with zero length and zero turns. Different-frequency radial bounds are `|1 − r|` and `1 + r`.

The full curve uses at least 768 segments and at least 256 segments per fastest active revolution, bounded at 3072. Small preset previews use a lighter sample count. Length sums the full-resolution chords, counts retracing again and is labelled approximate. All images use the same 720-unit coordinate frame and scale, allowing meaningful reference overlays.

Gradients use explicit drawing-space coordinates (`userSpaceOnUse`) so horizontal and vertical line degeneracies retain visible ink. Object-bounding-box gradients would fail on a zero-width or zero-height path.

Further reference: [Wolfram MathWorld: Epitrochoid](https://mathworld.wolfram.com/Epitrochoid.html). The article links this related rolling-circle family and distinguishes the studio's independently chosen rates. The implementation, examples, repeat calculations and exercises are original site content.

## Interaction and keeping work

- Six named examples, four palettes, line width and transparent backgrounds; all parameter controls are native keyboard-operable inputs.
- Playback is explicitly started, lasts ten seconds for a full interval, pauses on page hiding and stops on parameter changes. Reduced-motion preference disables animation while retaining the complete drawing and manual progress slider. There is no automatic playback.
- Optional construction arms and circles show the current pen position. The faint complete path stays visible while drawing progress is inspected.
- Pin a deep copy of every setting, overlay it as a dashed outline, compare values and restore it. References stay on the current page; export a version's JSON before changing it to retain that version across visits.
- SVG is a complete scalable trace with typed settings in metadata. PNG is 1600 × 1600 and preserves transparency. Both deliberately exclude reference overlays, arms and playback progress; the export area states this distinction.
- JSON and `#orbit=` links retain editable current settings. The dedicated language link preserves them. Import/URL validation canonicalises known fields, rejects invalid versions, ranges and excessive payloads, and retains valid current artwork on error. No records are written to storage or a backend.
- Failed downloads and clipboard writes expose copyable content. PNG failure falls back to complete SVG. Generation tokens prevent delayed file/import/clipboard work from replacing newer UI state or downloading stale artwork.

## Content and discovery

Both language editions contain six chapters, six interactive examples, three explanatory perspectives and three practical exercises. The method section defines units, sampling, repeated traversal, the ten-second replay and export boundaries. A complete default trace and all article content are server-rendered; controls enable after hydration.

The Life overview has a visual entry and chapter link. The existing creative invitation in Gaming links to the new medium. Reading guides, community/discussion, content discovery, quick navigation, mega navigation and sitemap include both editions. Existing destinations remain available.

## Validation

- Model tests use analytic circle, translated-circle, retraced-line and stationary-point examples; inspect every supported frequency pair; verify closure, vector bounds, phase behaviour, shared-factor invariance, sampling convergence and canonical recipe/link round trips.
- Export tests inspect metadata, full geometry, transparency, stable gradient coordinates and the absence of UI overlays or external references.
- Chromium tests exercise keyboard changes, pin/restore, manual and animated drawing, hidden-page pause, reduced motion, actual SVG/PNG/JSON downloads, PNG dimensions and pixel alpha, horizontal/vertical line ink, imports, invalid files, language-preserving links, malformed links and PNG fallback.
- Static integration checks cover both editions and existing discovery/guide routes. Visual checks use desktop light and mobile dark with text at 125%, plus a no-script mobile edition.

Local QA uses the established two-worker Windows export wrapper and offline-export browser transport. Those helper settings, local browser executable configuration, screenshots and built output are excluded from the repository change.

# Cell Studio / 分区画室

Cell Studio adds a complete bilingual geometric mosaic experience at `/life/cell-studio` and `/zh/life/cell-studio`. Visitors move 2–16 seeds, switch between nearest and power distance, inspect areas, preview eight centroid adjustments, retain a reference and export real inset contours or closed extrusions.

## Geometry

The domain is the square `[0,1000]²` in unitless drawing coordinates. Each seed contains X, Y and a radius parameter r in `[0,500]`. Nearest mode ignores radii; power mode minimises `d²−r²`. Comparing seed i with j gives a linear half-plane. Repeated convex clipping constructs each original cell, including square-boundary cuts.

The half-plane constant uses products of differences and sums rather than subtraction of nearly equal squared coordinates. Normalisation handles nonzero normals down to subnormal input magnitudes. Exact coincident sites compare their radii; equal scores resolve to the earlier identity. Hidden/zero-area seeds stay in the scene and table with absent centroids. Degenerate polygon remnants are removed instead of exported as invented cells.

Cells retain counterclockwise vertices, shoelace areas and uniform-area centroids. A seam offsets each original edge inward by half its width. Adjacent pieces leave the full requested gap; the outside border leaves a half gap. Thin pieces can disappear after insetting while their original area remains positive. CSV/table retain both quantities separately.

A centroid pass moves each nonempty seed to its original cell centroid, keeps radii fixed and leaves empty seeds unchanged. Eight passes are an inspectable finite sequence, not an equal-area guarantee or global-optimum claim. Seams do not influence centroid positions. Coordinates retain their full floating-point precision through session codes.

Analysis uses a bounded twelve-entry geometry cache keyed by sites, mode and seam. Appearance, height and camera changes do not recalculate clipping.

## Editing and preview

Pointer hit detection uses a 48 CSS-pixel target around seed markers. One drag is one undoable edit. Arrow keys move 5 units, Shift + arrows 25. Coordinate fields and a seed selector support all sites, including coincident ones. Visitors can add/remove seeds, switch rules, edit radius, seam, extrusion height and camera rotation, hide marks and choose three palettes.

The flat canvas uses a stable world projection. Its width is bounded by the available width, 760 pixels and 75% of the small viewport height, avoiding a whole-screen touch-drag surface on short displays. Canvas touch panning is disabled while pinch zoom remains available. The relief has a tighter camera frame that removes unused vertical space.

Preview freezes a sequence from the current scene. Step/play/pause/leave/adopt are explicit. Editing is disabled during preview until a pass is adopted or preview is left. Adopting creates one history edit; leaving retains the original work. Playback is finite, pauses for hidden documents and respects reduced motion, while manual steps remain available.

Sharing, exports and named versions capture the displayed preview pass. The share field follows the current displayed pass even after it has first been opened. Automatic last-session persistence retains the adopted scene, not a preview position. Pinning a preview captures its scene as the reference and returns to current editing. The reference keeps its own coordinates, radius, seam, appearance and camera. Each panel displays the same 0–1000 domain, though its CSS display size may differ.

Undo/redo retain 24 edits. Four named versions and the current adopted scene stay in `ronaldoli-cell-studio-v1` in this browser. Version-one bounded codes retain complete current/reference scenes; malformed imports preserve work. Restoration order is URL session > explicit study > local scene > default. Saving runs every 250 ms and on page hide, retaining framework history state. Storage and export failures provide link/settings alternatives.

## Flat and spatial output

Each inset convex polygon is triangulated into top/bottom fans and side faces. World Z is the actual chosen height. Facets have consistent outward winding; each piece is an independent closed solid. At zero seam neighbouring solids touch, without a boolean union.

The relief uses the same inset vertices and height, with a true orthographic camera at 30° elevation and adjustable horizontal angle. Its two projection rows are perpendicular and have equal norm, so thickness is not vertically exaggerated. Painter sorting and visible front side faces provide an SVG rendering with no WebGL dependency.

Six export actions:

| Action | Scope |
| --- | --- |
| PNG | Current displayed scene plus reference if pinned, twice the SVG dimensions |
| SVG | Numeric paths or projected polygon faces, 800 × 900 per panel |
| CSV | Current/reference seed coordinates and radii, original area/share/centroid and inset area/vertex count |
| DXF | Actual inset closed LWPOLYLINE contours in CURRENT/REFERENCE layers; AC1015, `$INSUNITS=0` |
| STL | Current displayed version only, separate closed ASCII solids with actual height |
| JSON | Complete strict version-one current/reference editable settings |

No user-provided labels enter SVG, STL or DXF geometry. Fixed identity letters and bounded numeric data supply the output. The interface explains scope, original versus inset area and unitless sizing. Fabrication needs a selected scale and material conditions.

## Content and existing areas

Eight original cases cover uneven seeds, a ring and centre, a weighted anchor, a hidden neighbour, a shared seed, boundary seeds, sixteen patches and a thin piece. Each has a bilingual description, an open question and a separately generated numerical image. Four longer readings explain nearest boundaries, power comparison, centroid passes and physical seams.

Two original six-paragraph bilingual notes join Life, feeds, comments and reading markers, dated 7 December 2026:

- `where-the-edge-belongs` /《边界落在哪里》
- `leave-room-between-pieces` /《给拼片留一道缝》

The homepage/Explore now pair Cell Studio and Tour Workshop in aligned cards instead of adding another full-width stack. The eight earlier native studio choices retain their order and semantics. Life/Gaming gain an entrance. Directory, quick navigation, Life mega menu, sitemap and shared community paths include both editions. Now updates its building thread and 7 December date, retaining unrelated profile facts.

`/api/cell-studio.json` is a visible same-origin download of all original scenes, raw region polygons, inset pieces, area records and nine states (initial plus eight centroid passes) per case. The illustrations, relief cover and localised social cards are reproducible through `scripts/generate-cell-assets.mjs`; the cover uses the default nine seeds with seam 12 and height 60. Metadata includes canonical/language routes and local social artwork.

Sources link to CGAL's explanation of weighted points/power diagrams and NUS research on centroidal Voronoi tessellations. This implementation uses its own half-plane clipping and rendering; it does not copy those implementations or imply the owner's participation in that research.

## Verification

- Production webpack build and TypeScript pass; 288 nonempty public page exports verified. The local webpack choice accommodates the existing dependency junction, without changing deployment configuration.
- Thirteen model/production-route tests check analytic bisectors/centroids, independent score-grid ownership over 24 generated fields plus eight studies, area conservation, coincident and near-coincident seeds, empty cells, seams and thin pieces, exact centroid movement, strict fractional codecs, orthographic projection scale, independently parsed STL closed edges/orientation/volume, real CSV rows and DXF/SVG geometry, original artwork and the production API/notes.
- Eleven dedicated browser checks pass, including actual SVG endpoints and areas, relief faces, pointer/keyboard/numeric editing, one-gesture undo, hidden/coincident recovery, preview/leave/adopt, live preview sharing, frozen references, finite play/hidden/reduced motion, all six downloaded files, bilingual fractional restoration, four-version capacity, invalid imports, 2/16 limits and a real Chrome phone-touch drag.
- Independent parsers: trimesh 5.2.2 loads all eight generated STL configurations and the actual browser download as watertight, consistently wound meshes; piece counts and positive area-times-height volumes match. ezdxf 1.4.5 loads/audits all eight CAD exports and the actual paired browser download with zero errors and zero repairs, unitless coordinates and expected entity counts. Both packages and networkx are local QA dependencies only.
- Visual/width checks cover both languages/themes at 320/390/768/1440/1920 pixels (20 cell-page combinations), with 125% narrow-screen text. Ten additional bilingual homepage width checks pass. No-script reading retains all cases and earlier studio entrances.

- Complete static suite after the final camera framing pass: 586 checks, 583 passed, three existing skips, zero failures. Canonical Kopi inputs were temporarily materialised from Git for hash-sensitive QA and restored afterwards; installed Python parses RSS. No PRISM application code is changed.
- Broader browser regression: 133/133 passed across Cell Studio, all nine previous studios, Home, portrait/navigation and profile pages. The final camera frame, viewport sizing and orthographic projection are included in this run.
- Changed-source ESLint and diff whitespace checks pass. The global format checker retains 51 existing PRISM whitespace/newline findings outside this batch.

No added application dependency, paid service, hosted font or runtime external API is required. Actual geographic production reach remains a post-deployment measurement. The owner reviews and merges the PR.

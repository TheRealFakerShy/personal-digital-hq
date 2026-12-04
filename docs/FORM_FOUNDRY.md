# Form Foundry — 4 December 2026

Form Foundry turns six parametric surfaces into editable 3D models. Visitors can shape and light a form, compare two versions at the same display scale and keep an image, a model or its generating settings.

## Review locations

| Surface | Path |
| --- | --- |
| English workbench | `/life/form-foundry#foundry-console` |
| Chinese workbench | `/zh/life/form-foundry#foundry-console` |
| Six form readings | `/life/form-foundry#foundry-forms` and Chinese counterpart |
| Original design note | `/life/notes/where-the-seam-meets` and Chinese counterpart |
| Starting recipes and mesh statistics | `/api/form-foundry.json` |
| Entrances | Home, Explore, Life and Gaming, in both languages |

## Geometry and interaction

- Six coordinate rules generate a continuous ring, signed-power pebble, six-rib lantern, rippled globe, trefoil tube and twice-turning elliptical loop. Fullness, vertical stretch and ripple affect the coordinates. Three sampling resolutions provide draft, balanced and fine meshes, bounded to 5,184 vertices and 10,368 triangles.
- Longitudinal seams, periodic tube seams and sphere poles share actual vertex indices. Each edge is audited for two incident faces with opposite orientation. Triangle areas, signed tetrahedron volumes, bounding dimensions and Euler characteristics are computed from the exported geometry. Face orientation is reversed when the global signed volume is negative.
- A and B share yaw, pitch, zoom, projection, light direction, colour, wire overlay and section height. Both use the larger bounding radius for their common display scale; centring each object does not independently enlarge it. Pinning retains A's recipe, and restoring A to B is an undoable form edit. Geometry undo/redo is bounded to 24 recipes.
- The WebGL 1 renderer uploads indexed triangles, smooth normals and wire edges. It owns and disposes its buffers, shaders and program. Context loss disposes the renderer while the context is lost, switches to SVG wireframe and rebuilds resources on restoration. A disposed renderer cannot issue further draw calls or delete invalid resources after restoration. The implementation follows the [WebGL 1 context-loss lifecycle](https://registry.khronos.org/webgl/specs/latest/1.0/).
- Dragging or focused arrow keys orbit either view; plus/minus zoom. Native form controls expose every setting to keyboard input. Automatic orbit requires an explicit action, respects system/site reduced motion and suspends updates in hidden tabs.
- A horizontal section discards the visible surface above a height. It has no cap and does not alter the exported model. SVG fallback displays the complete wireframe and keeps parameters and model exports available. PNG uses the current GPU canvas when available and rasterises the full wireframe when WebGL is unavailable.

## Saving and exports

- A bounded version-1 settings code includes both recipes and every view option. Links work across languages. Debounced URL updates preserve Next history state and replace stale shared settings after editing; reloading continues the edited version.
- The current workbench and up to six named versions are saved in `ronaldoli-form-foundry-v1` in the current browser. A storage failure offers a link/JSON alternative. This collection is separate from account synchronisation and encrypted workspace scopes.
- JSON imports require the supported version and a fully validated settings code. Invalid input leaves the current workbench intact. Recipe, view, boolean and slider step bounds are checked before mesh construction.
- OBJ contains shared positions, vertex normals and indexed triangular faces. Binary STL contains one normal and three positions per triangle, with an exact face count and byte length. Both export the complete form in dimensionless model coordinates; no physical unit or fabrication suitability is implied.
- Wireframe SVG preserves the full camera projection. PNG records B's displayed view. JSON restores A, B, the camera and the light. The same-origin static API publishes all six starting recipes and corresponding mesh statistics, labelled with model-coordinate units.

## Content and discovery

The bilingual page includes six authored shape descriptions and inspection questions, four explanatory readings and an export guide. The original six-paragraph note “Where the seam meets” /《接缝合上的地方》joins Life, reading identities, RSS, JSON Feed and search through the existing note model. The tool is registered in the community, content directory, quick search, Life mega menu and sitemap.

Home and Explore now present Form Foundry, Echo Atlas and Signal Garden through an exclusive native details group. The latest form studio opens initially; the other two remain available through mouse, keyboard and no-script disclosure. This bounds the initial vertical space while preserving the existing entry IDs and links. Life and Gaming retain direct entrances. The cover and two localised social cards are reproducible from the actual mesh with `scripts/generate-foundry-assets.mjs`.

## Validation and delivery

- Production build and TypeScript pass, with 250 verified nonempty public page exports. All changed source, scripts and tests pass ESLint and diff whitespace checks.
- The full static suite reports 513 tests: 510 pass, three existing conditional tests skip and none fail. Local Kopi inputs are temporarily materialised with their exact Git line endings, and the installed Python path is supplied for RSS parsing. The original working files are restored afterwards; these QA accommodations contribute no tracked changes.
- Six new static/model tests cover all six forms at three resolutions and both accepted parameter extremes, using independent edge-orientation, area and signed-volume calculations. Analytic sphere/torus convergence, stretch scaling, independently parsed OBJ/STL output, settings bounds, shared projection and bilingual export integration are also verified.
- All 52 browser regressions pass: eight Form Foundry, eight Echo Atlas, seven Signal Garden, 17 Home choreography and 12 portrait/navigation checks. Two strengthened checks then pass for positive automatic orbit and nonempty, error-free GPU rendering after actual context loss/restoration. Other coverage includes A/B/undo, links and reload, named-version persistence, actual five-format downloads, GPU-unavailable PNG fallback, invalid imports, native no-script entrances and reading.
- Responsive checks cover all six forms in both languages at 320, 390, 768, 1440 and 1920 pixels, including 125% phone text, light/dark preferences and reduced motion. Actual desktop hero, A/B workbench, narrow Chinese page, Home studio choices and Chinese social artwork were visually inspected.
- The repository-wide formatting script still reports the same 51 existing PRISM whitespace/newline findings outside this batch. No PRISM source is modified.

The local build uses webpack because the reused dependency junction is outside Turbopack's root; deployment configuration is unchanged. QA uses installed Chrome with software WebGL and the real production static export through the repository's offline transport. New core functionality and assets require no cross-origin service, paid resource or added dependency. Geographic production availability still requires measurement after deployment.

Delivery follows the existing pull-request review workflow. This batch does not merge or deploy itself.

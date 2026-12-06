# Linkage Atelier — 6 December 2026

Linkage Atelier is an original bilingual four-bar drawing workbench. Visitors change rigid-bar lengths, drag an input angle, place a pen in the floating bar's local frame, compare two versions and export the actual geometry. Eight illustrated studies include complete turns, disconnected angle ranges, an impossible closure and coincident circles.

## Review locations

| Surface | Path |
| --- | --- |
| English workbench | `/life/linkage-atelier#linkage-console` |
| Chinese workbench | `/zh/life/linkage-atelier#linkage-console` |
| Eight illustrated studies | `#linkage-studies` on either edition |
| Original notes | `/life/notes/keep-the-lengths`, `/life/notes/the-gap-in-the-path` and Chinese counterparts |
| Computed dataset | `/api/linkage-atelier.json` |
| Discovery | Home, Explore, Life, Gaming, directory, quick navigation, Life mega menu, sitemap and community identity |
| Current snapshot | `/now`, `/zh/now` and Home |

## Geometry and reachable angles

O=(0,0) and D=(g,0) are the ground pivots. The input endpoint is A=(a cos θ,a sin θ). B is the intersection of the circle about A with radius b and the circle about D with radius c. The selected side is the sign of the cross product of A→D and A→B. This explicit side convention avoids treating “open” and “crossed” as universal labels for arbitrary edited geometry.

The pen is `P=A+(u/100)(B−A)+(v/100)perp(B−A)`, with a left normal. The UI exposes g=20–200, a/b/c=10–200, u=0–150%, v=−100–100%, input angle [0,360), speed=10–90 degrees/second, four palettes and trace/construction toggles. Lengths are integer drawing units. Imported scenes validate finite angles, every discrete bound, booleans and side values. The exact-angle field preserves the entered value; the ordinary slider/manual drag uses tenths of a degree.

Circle intersection requires `|b−c|≤AD≤b+c`. The solver distinguishes separated circles, a unique tangent position and coincident equal circles. Coincident circles provide no unique B or P. Unclosed poses preserve the input and construction circles while omitting nonexistent joints; they do not distort a bar to fill a gap. The position residual is the maximum absolute error of the moving-bar lengths. The displayed transmission measure is the current acute angle between the floating and output bars, between 0° and 90°.

Using `AD²=g²+a²−2ga cosθ`, analytical bounds on cos θ give complete input-angle intervals. These can cover a full turn, wrap across zero or form disconnected arcs. The coincident-circle position is excluded from unique motion. Tangent-only arrangements remain representable but have no playback interval. These are ideal planar position relationships, without force, friction, inertia or manufacturing-clearance claims.

Trace samples use 0.5° steps from 0° through 360°, supplemented with each analytical interval's endpoints and midpoint. Missing or ambiguous poses split the trace into separate polylines. This both avoids bridging unreachable gaps and retains very narrow feasible intervals that could be missed by a uniform grid alone. CSV keeps every sample's actual status and leaves nonexistent B/P coordinates empty.

## Interaction and comparison

Dragging or clicking anywhere on the drawing selects an input angle about O. One pointer gesture creates one undo record. The stage is keyboard accessible: arrows adjust one degree, Shift+arrows ten degrees, Home returns to zero and End to 359°. Dedicated step buttons, an angle slider and a finite exact-angle input provide alternatives. Edits have 24-entry undo/redo; invalid imports or angle entries preserve active work.

Explicit playback turns a fully reachable input or follows a triangular phase within the current connected interval. Limited intervals reverse 0.1° inside their endpoints. The renderer never jumps across a disconnected gap or a coincident-circle hole. Hidden documents and system/site reduced motion stop playback. The drawing uses SVG and needs no WebGL. Half-degree traces and shared-scale camera bounds are cached for eight geometry keys; changing only the moving angle reuses those values. Trace paths are also memoised separately from joint positions.

A pinned reference preserves its exact geometry and input angle. Both paths use a shared projection and unit scale; the reference bars remain at their saved angle while the current mechanism moves. Reference restore, removal, sharing and settings import retain the intended separation between current and pinned versions.

Version-1 codes retain both complete scenes, including geometry, side, angle, speed, palette and display toggles. URL settings take precedence over a study query and local data; updates preserve Next history state. The code is bounded to 600 characters, with a separate bounded JSON-envelope input. Invalid references reject the entire imported session rather than partially replacing work.

`ronaldoli-linkage-atelier-v1` stores the current session, six named versions and an eight-bit explored-study record in this browser. A 250 ms save interval and page-hide/visibility flushes persist state. Storage failures offer link/JSON alternatives. These are local records with no account-sync claim.

## Six export options

| Output | Contents |
| --- | --- |
| PNG | 1600×1440 rendering of current bars, visible trace, pinned trace and parameter labels |
| Still SVG | 800×720 vector drawing at the current input angle |
| Motion SVG | 97 actual solved positions over one motion pass, holding the final frame; reduced motion shows the still version |
| CAD DXF | ASCII AC1015, unitless world coordinates, distinct layers, bar/pen construction lines, joint circles and disconnected trace polylines |
| Positions CSV | Current and optional reference samples: angle, status, A/B/P coordinates, acute transmission angle and closure residual |
| Settings JSON | Supported schema version and a complete restorable current/reference code |

Motion SVG follows the current connected motion range and speed. It samples actual positions, rather than morphing lines through inaccessible angles. Its final frame stays visible after the finite pass. Impossible or non-unique current poses cannot export motion. The still, CSV, settings and CAD exports remain useful for inspecting those geometries.

DXF has explicit table and object handles, declared layer/line-type records and `$INSUNITS=0`. Polyline coordinates remain in the mathematical y-up frame, independently of the SVG's screen projection. Each missing-angle gap starts a new polyline. Eight generated configurations are checked with ezdxf 1.4.5, with zero audit errors and zero repair entries. This parser is a local QA dependency only; it is not added to the application or deployment dependencies.

## Content and continuity

Eight original studies cover a steady turn, longer reach, separated arcs, the opposite assembly side, pen-only changes, narrow travel, unreachable circles and coincident circles. Each has a bilingual introduction and a specific exploration question. Four readings explain circle closure, analytical reachability, local pen coordinates and retaining constraints with a drawing.

Two original six-paragraph bilingual Life notes, “Keep the lengths” /《把长短留住》and “The gap in the path” /《轨迹里的空档》, join Life, feeds, search, comments/reading identities and related links. They reflect on this new numerical experiment without inventing biographical incidents or achievements. Now retains its 6 December 2026 date and existing profile facts, updating the building thread to Linkage Atelier, Rhythm Loom and Fractal Voyage.

Home/Explore now expose eight native studio choices, with Linkage Atelier first and all earlier seven experiences available. Life/Gaming retain direct entrances. Directory, quick navigation, Life mega menu, sitemap and shared community identity include both language routes. Eight study portraits, a separate cover and two localised social cards are reproducible from the actual model using `scripts/generate-linkage-assets.mjs`. Existing native-disclosure browser tests now locate earlier studios by their own feature identity instead of repeatedly shifting positional selectors.

The same-origin dataset publishes all eight scenes, their analytical domains and 24 actual position probes at 15° intervals. The visible source link makes it directly downloadable. Full half-degree records remain available through CSV.

## References and validation

- [University of Illinois mechanical reference: four-bar linkages](https://mechref.engr.illinois.edu/dyn/aml.html): mechanism and coupler-point context.
- [Autodesk DXF reference: LWPOLYLINE](https://help.autodesk.com/cloudhelp/2020/ENU/AutoCAD-DXF/files/GUID-748FC305-F3F2-4F74-825A-61F04D757A50.htm): subclass, vertex-count and coordinate fields.

Twelve new model/export tests use an independent law-of-cosines construction, a broad deterministic geometry grid, independent triangle feasibility, world-length constraints, connected-interval playback and an independent DXF parser. They check tangent/coincident/missing poses, pen coordinates, both sides, precise codecs, shared projection, sample endpoints and gap separation, genuine CSV/DXF, all 97 motion frames and real production discovery/data output.

Browser coverage checks actual SVG endpoints and residuals, keyboard/pointer gestures, one-gesture undo, pinned comparison, impossible/ambiguous recovery, interval playback, pause/hide/reduced motion, exact input, all six downloads, language/reload persistence, six-version capacity, eight study records, mobile layouts and no-script reading. The actual browser-downloaded DXF is also retained for independent parser QA.

QA uses installed Chrome and the genuine production export through the existing offline transport. A local webpack build accommodates the reused dependency junction; deployment configuration is unchanged. New interaction, artwork, datasets and exports add no runtime dependency, external API or paid service. Geographic production reach remains a post-deployment measurement. Delivery follows the established owner-review PR workflow.

- The full static suite contains 562 checks: 559 pass, three existing tests skip and none fail. The post-build model/route suite passes all 31 checks.
- The full browser regression passes 111/111: eleven Linkage Atelier, ten Rhythm Loom, eleven Fractal Voyage, ten Photon Relay, eight Wave Observatory, eight Form Foundry, eight Echo Atlas, seven Signal Garden, 17 Home, 12 portrait/navigation and nine profile-page checks.
- Production build and TypeScript pass with 276 verified nonempty public page exports. Changed-source ESLint and diff whitespace checks pass.
- Both languages and colour themes pass all 20 combinations of 320/390/768/1440/1920-pixel page widths, including enlarged phone text. Desktop hero, current/reference console, Chinese mobile controls, reading and social artwork are visually inspected. Phone joint labels are enlarged and outlined, with ground labels offset below the pivots.
- Eight generated DXF configurations and the actual browser-downloaded current/reference file pass ezdxf audit with zero errors and zero repairs. The downloaded file contains 24 genuine entities in unitless coordinates.
- Repository-wide formatting retains 51 existing PRISM whitespace/newline findings outside this batch; no PRISM source changes. For static QA, two hash-sensitive Kopi inputs are materialised from exact Git bytes and restored afterwards, and the installed Python runtime parses RSS. These local accommodations make no tracked source changes.

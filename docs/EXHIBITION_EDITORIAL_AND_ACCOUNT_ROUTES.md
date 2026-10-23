# Exhibition, journal hierarchy and account routes — 23 October 2026

## Base and scope

PR #49 is squash-merged at `c1dbc87a6d58d4149ede6f4c4b0fcb24486fb3fc`. Production `build-info.json` reports `c1dbc87a6d58`, built at `2026-10-23T02:02:28.920Z`. This batch remains a reviewable PR; it does not deploy production or provision account infrastructure.

The visual goal is to restore a stronger editorial hierarchy while retaining the previous contained module edges, grouped chapter indexes, normal document scrolling and readable layouts. No new package, external asset service or paid API is introduced.

## Exhibition

- The three approved WebP originals remain unchanged. Portraits use alternating picture-and-caption spreads; the battle scene gets a full-width plate. A native three-item contents list, image specifications and colour-accented reading notes give each image a distinct place in the exhibition.
- Nine bilingual detail studies examine the face, held light and lecture-room diagrams; expression, costume and companions; and shield, attack marker and contrasting scales. These are present-day visual readings, alongside the existing sourced creative-history passages. They do not add personal production history or present fan art as a raid guide.
- The existing native dialog keeps fit, actual-size, fullscreen, previous/next and Escape/focus-return behaviour. Close reading adds a complete-image map, three numbered focus points, an enlarged SVG view and the corresponding explanation. Text buttons provide the same choices as the map.
- Crop coordinates are clamped inside the original. `preserveAspectRatio="xMidYMid slice"` fills different-shaped panels; actual QA exposed the default SVG letterbox area revealing unwanted context/blank space before this was set. Near-edge crops remain based on the clamped viewBox and may be further clipped to fill the displayed panel.
- Current artwork selection resets the reading mode and selected detail; returning to the lens starts at its first point. The dialog heading/close button stays available as the long mobile panel scrolls.
- All nine written studies also appear in native disclosures beside the static gallery images. Image links continue to work without the dialog enhancement. Existing AI-assistance and Square Enix attribution remain explicit.

## Life and discovery

- The first visible note becomes a large illustrated lead spread. The remaining notes form a tighter illustrated index. Searching or changing date order moves the lead to the first visible result; hidden cards remain hidden despite the new grid styles.
- Add the independently written bilingual reflection **Give an idea enough shape to work with / 让一个想法，变得足够具体。**, dated 23 October. It connects the already published Hrothgar lecturer/Manaward brief, Kopi meeting questions and the accurately recorded 21 cm classroom tower. It is a present-day reflection, not a newly discovered historical event.
- Add its original abstract SVG motif, seven paragraphs per language and three onward readings. The note joins generated routes, metadata, sitemap, full-text feeds, offline anthology, search, reading catalogue, shared discussion and saved-position mechanisms through the existing registries.
- There are now eleven notes. The four homepage selections follow the existing date-based selection; the race note remains in Life and Explore even when it falls outside those four. Tests now check that intended discovery rather than assuming a specific note stays featured forever.
- Use an explicit bilingual accessible name for the date-order selector after real QA found that its wrapping label included option text. Raise the small pillar method numbers, evidence aside and related-path text to 1rem.

## Account evaluation

`ACCOUNT_ROUTES_2026-10.md` explains authentication, authorization, business data and operations; current implementation; Waline self-hosting, CloudBase Singapore and Supabase Singapore; additional options; login methods; current primary-source prices and limits; maintenance, migration, sync conflict handling and staged activation.

The long-term provisional preference is a CloudBase Singapore proof of concept, with Supabase Singapore an equivalent serious alternative. Existing Waline is the fastest comment-first route. The weighted table leaves 25% for actual mainland/overseas testing unscored; the other totals are architectural judgments, not measured service performance. No provider has been selected or activated. Current native account forms remain bound to the prepared Waline adapter and the public URL remains empty.

## Export reliability

The first build reported the new article among rendered targets but omitted its two HTML exports. A repeat build produced them; a subsequent clean build also passed. The precise upstream cause was not established. No generated files were hand-copied into the production export.

Add `check-export-pages.mjs` before the build-identity write. It compares public prerendered page routes with nonempty actual HTML files, rejects unexpected paths or an empty page inventory, and fails the build if any page is missing. It skips internal pages, explicit not-found entries and non-page route handlers. It is intentionally specific to this site's current flat static export. A fixture regression exercises a missing newly rendered page, an empty file, success and invalid paths.

## Validation

- Final export: 84 generated targets, 79 HTML documents; the guard verifies 76 public page exports. Both new language editions are present. TypeScript and ESLint pass; formatting is checked again after documentation updates.
- 98 applicable static/Node checks pass on the final export. One unchanged owner-brand packaging assertion is excluded because its two private input binaries are unavailable in this checkout. Their tracked identities and the two old QA-image identities are preserved; public asset boundaries pass.
- 92 browser-free logic/service checks pass, followed by a focused rerun of the two new logic tests after focus-point calibration. They check crop bounds/point containment, a hand-calculated battle crop, and the new note's search, discussion, reading-record and onward identities. The unchanged account service tests are isolated fixtures, not a public deployment.
- Supported Chrome checks Chinese light at 390 CSS px for Life search, the new seven-paragraph note, gallery continuation, detail selection, modal width, Escape and focus return. English dark at 768 checks journal sorting, empty state/reset, gallery spreads and detail choices. Chinese dark Life and English light Work/gallery at 2048 check the large-screen composition, exact date-selector naming and method-number size. The sampled documents/modal containers have no horizontal overflow. The final calibrated lecturer point and filled crop are rechecked at the normal desktop viewport.
- Added browser regressions for detail selection/mode reset/focus return and for the journal lead following filters/order. These UI tests were authored but not run as the full automated browser suite; the behaviours above were exercised through the supported preview browser.
- Native Chrome font scale was used. This is not a full browser-zoom, enlarged-text, reduced-motion, print, fullscreen, real-device or browser compatibility matrix. No new download flow is introduced or claimed verified. Private assets are not published.
- Actual screenshots: `images/exhibition50-spread.jpg` and `images/exhibition50-lens.jpg`. They are internal QA records, not public runtime assets.

## Next work

1. Continue the same editorial treatment in Work original-material exhibits and their source-to-tool paths, rather than applying identical cards to every section.
2. Validate the chosen unified account route with two isolated users, one shared bilingual discussion and one private saved item before selecting a production configuration.
3. Extend device, larger-text and accessibility checks, and continue adding source-backed material across the four pillars. Keep free public reading and the existing local workspace useful throughout.

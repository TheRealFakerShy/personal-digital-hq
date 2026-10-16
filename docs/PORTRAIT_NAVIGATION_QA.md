# Portrait and quick navigation review

Base: merged PR #17, main `8d071a6f40c3331c4751d729fc6e8a678e0e8fe5`.

This batch extends the bilingual static Next.js site on EdgeOne. It adds no dependency, paid service, remote search, account system or media asset.

## Content and behaviour

- About opens with four editorial perspectives: systems, strategy, learning through play and everyday observation. Copy is grounded in the already public Home/About material, Kopi case, Hungary 2019 article and Skyfrond story. It adds no new biography, quantified achievement, employment claim or private-life detail. Each perspective links to real localized passages and states the relevant evidence boundary.
- The faceted portrait uses the established LJL vector mark. Colour and planes respond to explicit selection. Fine-pointer depth is bounded and frame-coalesced; leaving the surface, changing input capability, reduced motion and unmounting clear the effect. There is no continuous animation loop or scroll hijacking.
- Perspective fragments support native entry links, browser Back, reload and language switching. Without JavaScript, all four introductions and passage links remain visible. The Home invitation leads to the matching perspective.
- The header's quick-navigation launcher falls back to Explore without JavaScript. With JavaScript, a native modal supports Ctrl/Command K, bilingual literal queries, relevance ordering, arrows, Enter, Tab, Escape, backdrop dismissal and explicit close. Search input is labelled, results are native links, the background is inert and scroll-locked, and focus returns to the launcher. A nonempty search field does not consume the first Escape press.
- The curated index uses existing routes, article chapters, experiments, concepts and both CV editions. Queries never leave the browser and are not persisted. Results do not prefetch; empty results retain a native Explore exit. There is no new API or third-party request.

## Verification

Automated checks cover all indexed routes and section targets, bilingual queries, literal/malformed input, perspective history and deep links, localized handoffs, native fallback, modal focus and dismissal, repeated use, reduced motion, and 360/390/768/1024/1440 px layouts in both languages and themes. The earlier static-profile test is updated to permit the four deliberately disabled server-rendered perspective controls while retaining the other form/placeholder guards.

Validation passed: formatting, lint, TypeScript, production static build, all 34 static checks and all 124 Chromium tests (including 12 new portrait/navigation tests). Desktop and Chinese mobile screenshots were reviewed. A targeted solid-background text scan across 20 perspective/modal, theme and language combinations found zero contrast flags at 4.5:1 normal / 3:1 large text. Decorative lines and the blurred modal backdrop are outside that targeted scan; this is not a full accessibility certification.

## Loading and deployment observations

The same local production build measurement sums gzip-compressed sizes of the initial script tags (including shared Next/React runtime). Against the PR #17 baseline, Home adds 7,657 bytes; About adds 9,960 bytes; Explore adds 7,199 bytes. Each still has eight initial script tags. This is an artifact-size comparison, not a measured CDN transfer or real-user speed score. The portrait adds no raster image, video, webfont or animation library.

Production HTTP checks returned 200 for Home, About and Chinese Explore, with the concept-atlas markup present in Explore. This execution environment's Chromium returned `ERR_EMPTY_RESPONSE` on production, so external podcast playback remains unverified here. Existing on-demand loading, no-autoplay and external fallback behaviour are retained and covered by the local regression suite. Network and regional media availability need observation on the owner's real deployment network.

## Follow-on direction

Prioritize a more substantial public-safe Life story or a further Work case when its exact original material, attribution and publication scope are resolved. Further motion work should improve the reading sequence and keep the static/reduced-motion version complete. Continue measuring actual production loading and media reach before adding heavier visual services. Reuse the existing CV and Kopi materials; do not request them again.

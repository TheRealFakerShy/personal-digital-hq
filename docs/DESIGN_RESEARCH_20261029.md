# Immersive design, navigation and visitor preferences

Reviewed 29 October 2026. Delivery: a reviewable PR against main after #77. The owner will squash merge and delete the branch.

## Reference study and its limits

The study used official page content and developer documentation. The available web reader exposed headings, navigation, image descriptions, gallery structure and calls to action. An interactive reference browser was unavailable. Consequently this record does not claim frame-by-frame observation, private source access, or knowledge of the brands' exact scroll equations, shaders, libraries or performance. The implementation below is original code inspired by the observed structures.

| Official reference | Observed structure | Application here |
| --- | --- | --- |
| [Apple US](https://www.apple.com/), [China](https://www.apple.com.cn/), [Singapore](https://www.apple.com/sg/) | Shared product families, prominent imagery, short headings and clear onward actions; localized wording and offers | Retain recognizable bilingual sections; use a large chapter stage with direct routes into existing work |
| [iPhone 18 Pro US](https://www.apple.com/iphone-18-pro/), [China](https://www.apple.com.cn/iphone-18-pro/), [Singapore](https://www.apple.com/sg/iphone-18-pro/) | A product story divided into feature sections, media and deeper detail | Four authored chapters, a visible chapter index and direct reading links; our own scroll scale and crossfade mechanics |
| [Apple Materials HIG](https://developer.apple.com/design/human-interface-guidelines/materials) | Glass as a navigation/control material; readable content and accessibility variants matter | Optional glass on functional chrome, with opaque long-form content and reduced-transparency controls |
| [Apple Motion HIG](https://developer.apple.com/design/human-interface-guidelines/motion) | Official motion-design reference | Treat reduced motion as a first-class alternative; the exact animation timing here is our choice |
| [Louis Vuitton US](https://us.louisvuitton.com/eng-us/homepage) | Campaign imagery, category navigation and editorial/cultural entry points | Preserve curated atlas chapters alongside a searchable full collection |
| [Porsche International](https://www.porsche.com/international/) | A dominant campaign and structured family cards with concise actions | Give each interest a recognizable visual identity and a clear route onward |

Browser implementation references: [MDN backdrop-filter](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/backdrop-filter) and [MDN localStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage). CSS glass approximates a visual material; this is not the native iOS rendering implementation. No brand photography, video, product assets or proprietary code was copied into the site.

## Implemented experience

### A stable navigation layer

The original close timer belonged to individual navigation items. Moving away from a trigger could schedule dismissal while the pointer was travelling toward its content. The new timer belongs to the entire header, including the expanded panel: travelling through that region cancels dismissal. Leaving the header permits a 500 ms grace period. Clicking a preview pins it until explicit dismissal, another menu, an outside click or a route change. Clicking the pinned trigger again closes it. Keyboard and touch use the existing native disclosure behavior, including exclusive opening, ArrowDown, Escape and focus restoration.

Visitors may choose click-only navigation. Normal section navigation, the command navigator and no-script links remain available.

### A complete atlas beside curated chapters

The full-site entrance now has two views: the seven curated chapters, and the complete searchable content collection. The collection reuses existing bilingual content records and adds missing overview pages. It includes Home, About, Now, Contact, Explore, the reading space, tools, individual stories and PRISM. Search accepts both languages; category filters, result counts and an empty-state reset make the larger collection manageable. A direct PRISM route is visible in the toolbar.

The atlas remains a native modal dialog with keyboard containment, Escape, backdrop dismissal, scroll containment and focus return. Without JavaScript the entrance leads to Explore.

### Four worlds in one scroll story

The home page gains four bilingual chapters: Cornell Greenway work, the Hungary 2019 race study, gaming and PRISM, and Singapore in 2026. Existing home sections and source articles remain intact.

On sufficiently large screens a sticky stage derives progress from normal document scrolling. Images scale and crossfade; chapter controls scroll to the corresponding position. The implementation uses passive scroll listeners, requestAnimationFrame and IntersectionObserver. It stops scheduling offscreen and when the tab is hidden. It does not intercept wheel input or autoplay video. Inactive panels are inert and hidden from the accessibility tree so overlapping links cannot receive focus.

Phones, tablets, reduced-motion preferences and stages too short for the complete text show all four chapters in normal flow. A CSS media fallback responds to system motion changes immediately, while ResizeObserver reconciles panel focus even when a browser defers its media-query notification during scrolling. The existing home and scene controllers share the system-motion query. No-script HTML contains all chapters. Print reconstructs the chapter sequence.

Existing assets retain their provenance: the original Greenway team-report figure is labelled with its date and simulated inputs; the moonlit catfish remains labelled as AI-assisted fan art. The circuit and city illustrations are authored SVG artwork, rather than race measurements or personal photography. Singapore copy links to the established personal chapter and adds no invented dates, credentials or achievements.

### Visitor-controlled appearance

The appearance menu retains the existing light/dark/automatic theme controls and adds:

| Setting | Choices |
| --- | --- |
| Visual style | Signature, Glass, Editorial |
| Page width | Comfortable, Wide |
| Motion | Follow system, Reduce effects |
| Transparency | Translucent, Opaque surfaces |
| Text size | Standard, Larger |
| Navigation | Hover preview with click to keep, Click to open |

Signature remains the default. Editorial adds warm light/dark palettes and serif display headings. Glass concentrates highlights, blur and translucent surfaces on navigation and controls. Reduced transparency and unsupported-filter fallbacks use opaque surfaces.

Preferences live in this browser's localStorage under `ljl-display-v1`, independently from account/reading records. They are validated against small fixed enums before application, applied before paint, shared across language routes and synchronized across tabs. A reset restores defaults. Blocked storage still permits immediate changes and shows an honest temporary-only status. Search queries are not persisted. No cookie service or server identity is needed for these settings.

## Next concrete design phases

1. **Project-detail storytelling:** extend one original project into a chapter-led reading experience with an overview, source figure, contribution and interactive finding. Keep every original reading path; measure the first implementation before extending it to the other projects.
2. **Singapore visual chapter:** use the owner's selected original street, campus or everyday photographs to develop an image-led sequence with meaningful captions. The current illustrations are usable immediately; actual photography would materially improve this next step. Ask for a small selected set when beginning it.
3. **Exhibition detail transitions:** add optional image-to-detail continuity and keyboard comparison while retaining the existing original assets and annotations. Keep a static/reduced-motion path and avoid hiding source captions.
4. **Shared visual system:** apply the selected spacing, type and material rules to individual tool wrappers, then inspect dense tables and reading pages separately. Preserve the PRISM application's established controls and data behavior.
5. **Motion and performance review:** measure real browser traces, interaction responsiveness and image costs on the selected pages. Consider View Transitions or CSS scroll timelines only after verifying support and fallback behavior; do not add an animation dependency merely for visual novelty.

## Verification

The production export contains 108 nonempty public pages. Local Windows QA used the installed Chrome, two build workers and a local-only filesystem shim: concurrent recursive `mkdir` failures were accepted only when the requested directory already existed. Those environment adjustments are not part of the application or its production configuration.

Browser QA loads the real HTML, JavaScript, CSS and assets from the production export. Loopback networking is blocked here, so the opt-in `PW_OFFLINE_EXPORT=1` fixture fulfills local requests from disk, including manually created no-script contexts. External services retain the existing deterministic test mocks. On Windows it maps Next's dot-joined segment requests to the nested segment files generated by that platform. No application state or interaction result is mocked. Normal runs continue to use the local HTTP server.

The regression updates retain their original assertions while accounting for the current navigation and content: the project-selector count excludes the new appearance controls; Gaming includes the existing PRISM section; Now uses its already published 27 October date; Work's atlas feature uses its already published negotiation-room route. The symlink check reports a skip when this Windows sandbox refuses junction creation, while incomplete-export rejection is checked separately on every platform.

Final checks ran sequentially against one completed, unchanged export:

| Check | Result |
| --- | --- |
| Production build and export verification | Passed; 108 public pages |
| Targeted browser regression | 59 passed across six spec files |
| Full static test suite, including PRISM | 157 passed, 0 failed, 3 skipped |
| TypeScript | Passed |
| Lint for changed implementation and harness | Passed with no warnings |
| Repository-wide lint | 0 errors; 3 existing warnings in PRISM JavaScript |
| Formatting of every changed file and `git diff --check` | Passed |
| Repository-wide formatting baseline | 45 existing PRISM JSON files lack final newlines; preserved without unrelated data edits |

The three skips are Windows-only limitations: two POSIX child-signal forwarding tests and one junction-creation test. Incomplete-export rejection remains independently tested. Browser coverage includes both languages, navigation hover/click/keyboard dismissal, all 68 catalogue entries and all canonical destinations, saved and blocked preferences, cross-tab updates, 375–2048 px layouts, enlarged text, mobile image/text separation, live system-motion changes, no-script output and home teardown. Desktop screenshots were inspected in Signature dark and in Glass and Editorial light/dark variants, plus the settings panel, full atlas and mobile chapter layout.

Physical-device testing, Safari/Firefox execution and interactive inspection of third-party reference animations are outside this environment's verified coverage. No production deployment or merge is included in this delivery.

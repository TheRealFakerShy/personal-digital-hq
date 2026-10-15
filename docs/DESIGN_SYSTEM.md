# Design System

## Status

Direction and constraints, not a finished visual specification. Final tokens require mood-board, content, and prototype validation.

## Brand

**Public identity:** Ronaldo Li

**Formal identity:** Jinglin Li / 李京霖

**Visual monogram:** LJL

**Gaming identity:** TheFakerShy

The naming hierarchy represents one person across different contexts:

- **Ronaldo Li** is the primary public identity.
- **Jinglin Li / 李京霖** is the formal identity.
- **LJL** is the visual monogram.
- **TheFakerShy** is the gaming identity.

These are contextual expressions of one coherent identity, not separate personas.

## Homepage composition

The first screen must give equal conceptual weight to:

1. Work & Learning
2. Formula 1
3. Gaming
4. Life

“Equal” means equal discoverability and dignity, not necessarily four identical cards. Visual hierarchy may vary by viewport, but no dimension should be treated as a hidden hobby or an afterthought.

## Experience principles

- **Layered, not crowded:** reveal depth through navigation and progressive disclosure.
- **Personal, not performative:** distinctive details should support meaning rather than decoration.
- **Capable, not corporate:** professional material can be rigorous without flattening personality.
- **Editorial, not dashboard-heavy:** content should remain readable and calm.
- **Fast by default:** motion and media must not compromise access or responsiveness.
- **Bilingual by design:** Chinese and English layouts are designed together.

## Visual direction to explore

The approved direction is dark, cinematic, precise, premium, and personal. Orbital/lens geometry and restrained telemetry references support the editorial hierarchy rather than becoming decoration.

Avoid:

- generic AI-portfolio gradients;
- excessive glass effects;
- permanent neon “gaming” styling;
- visual metaphors that make the professional dimension feel dominant;
- dense homepages that attempt to show the entire archive at once;
- motion that blocks reading or navigation.

## Typography

Requirements:

- excellent Latin and Simplified Chinese readability;
- predictable fallback behavior on mainland China and global devices;
- clear distinction among display, body, metadata, and code/data text;
- no dependency on a remotely hosted font that can block first render.

Initial implementation should prefer system or self-hosted fonts. Font licensing and Chinese glyph coverage must be verified before adoption.

## Color

The system should define semantic tokens rather than hard-coded page colors:

- canvas and elevated surfaces;
- primary and secondary text;
- subtle and strong borders;
- interactive and visited states;
- success, warning, and error states;
- four pillar accents;
- data-visualization categories.

Pillar accents must remain accessible and should not turn the four dimensions into unrelated microsites.

Initial signal tokens are:

- Work: `#C8FF4A`
- Formula 1: `#FF705E`
- Gaming: `#B99CFF`
- Life: `#58C9FF`

## Layout

- Mobile-first responsive behavior.
- A consistent content width for long-form reading.
- A wider canvas for case studies, timelines, galleries, and data tools.
- Stable spacing scale and grid.
- Homepage composition must retain four-way balance on small screens.
- Avoid layout shifts from fonts, images, or embedded content.
- Let content determine page length; do not create empty dark sections to imply sophistication.

## Motion

Motion may clarify hierarchy, transitions, or data changes. It should be brief, interruptible, and optional.

- Honor `prefers-reduced-motion`.
- Avoid scroll hijacking.
- Avoid essential information that exists only in animation.
- Do not autoplay heavy video or audio.
- Keep interaction feedback immediate.

### Lower-homepage color and motion arc

Selected Threads accelerates the editorial rhythm with offset plates and signal-colored edges before Life changes the material language. The Life transition deliberately crosses cool blue and violet, muted rose and copper, and finally ivory rather than switching to one warm background. Now uses a restrained position rail; Journey uses a chronological progress rail; Contact converges all four signal accents with the warm palette into a quiet horizon and aperture.

At widths above 900px, plate depth and scroll-linked progress provide the fullest composition. Tablet reduces offsets and travel. Mobile removes plate travel and keeps every module in natural single-column order. Enhancement never controls content visibility. Reduced motion removes spatial travel and progressive line drawing while preserving the static color progression, hierarchy, and focus treatment.

## Core component families

- site header and global navigation;
- identity/brand lockup;
- four-pillar entry system;
- cards and editorial lists;
- long-form prose;
- project/case-study sections;
- timeline entries;
- media figure and gallery;
- data visualization shell;
- tags, filters, and metadata;
- language and theme controls;
- empty, loading, error, and offline-tolerant states.

## Accessibility baseline

Target WCAG 2.2 AA for public pages.

- semantic HTML and logical heading order;
- keyboard-complete navigation;
- visible focus states;
- sufficient contrast in all themes;
- meaningful alt text and captions;
- form labels and useful error messages;
- touch targets appropriate for mobile;
- reduced-motion support;
- no color-only meaning;
- testing with zoom and common screen-reader flows.

## Token strategy

When implementation begins, define tokens for color, typography, spacing, radius, borders, elevation, motion duration/easing, breakpoints, content widths, and z-index layers.

Tokens should be host- and framework-independent where practical. Record significant changes in [DECISIONS.md](DECISIONS.md).


## Brand/navigation release — 16 October 2026

The LJL Confluence mark uses three letter paths on a shared grid: two angular L forms flank a returning J curve; a small square acts as a signal accent. `lib/brand.ts` is the geometry authority. The mark appears in navigation, the Signal Core, the contact aperture, the footer, and the favicon. Owner-only ink/paper SVGs and a presentation board are in `design/brand/`; preserve the full viewBox as clear space and do not stretch the mark. The mark remains legible without its accent color.

Navigation is a floating frame with a fine signal seam, larger wordmark, corner brackets on hover/current state, and separate social, appearance, and language controls. At compact widths the full route list remains horizontally scrollable. Menus use native details/summary, with Escape and outside dismissal enhancements.

Dark mode retains cinematic materials; light mode uses warm paper, forest ink, and darker signal colors. Theme materials extend through cards, pillar rooms, profile pages, Kopi, and the observatory rather than applying inversion. Warm editorial transitions remain intentional. The observatory provides two 24-hour dial motifs, actual local calendar dates, and optional weather; it is not a live-status indicator.

## Daylight and legibility refinement — 16 October 2026

Keep three top-level appearance choices. Auto exposes separate system, local schedule, and sunrise/sunset sources with an active basis and readable fallback. The popover scrolls within short viewports. A local schedule means 07:00 inclusive to 19:00 exclusive in the browser's configured zone; solar mode uses the selected estimated/permitted location and displays that provenance.

Use stronger functional borders than decorative separators. Utility outlines, card boundaries, clock ticks, chart bars and download rows must remain distinguishable in both materials. Increase small zone/footnote/caption text to a practical reading size. Selected navigation combines weight, border, and accent corners. Preserve atmospheric imagery behind dedicated stable reading panels when a changing gradient would weaken text contrast.

About's public resources connect the F1 strategy experiment and the downloadable Kopi evidence. LJL distribution assets are owner-only in `design/brand/`, outside the exported site. Each public screenshot also has a direct download affordance. Keep the full-resolution viewer and existing bilingual case navigation intact.

## Strategy study and reading paths — 16 October 2026

Use the F1 signal accent against shared ink/paper materials. The race study uses an original orbital position/pace graphic and a three-node source-backed timeline; the laboratory is a separate framed instrument. Controls and charts must expose assumptions, units, a data table, and the distinction between a time crossing and an overtake. No animation starts automatically. Playback pauses in hidden tabs; reduced motion retains manual lap inspection. Graph lines differ by pattern as well as color. Related-reading cards connect the three published details in both languages.

## Reading rail, comparison and share cards — 16 October 2026

The reading guide is a compact sticky rail below the global header. Its signal accent ties it to the article; chapter numbers, current-state borders and horizontal overflow keep it useful at narrow widths. Header and rail measurements set fragment-target clearance, accounting for the existing document scroll padding. Never create fake read-time, completion badges or persisted reading history.

The strategy comparison panel separates fixed A assumptions from editable B. Both curves share axes and horizon; A is dotted cyan, B solid F1 red, and the equal-pace baseline is dashed. Readable text, an explicit time difference, and an extra lap-table column complement the graph.

Share-card composition is 1200 × 630: LJL/Ronaldo signature, signal label, two-line localized title, concise description, and an original geometric study. Work uses three overlapping screens; F1 joins orbital position/pace and a symbolic chase; Gaming uses opportunities and a probability motif. These are editorial illustrations, not measured datasets. Source content is in `design/article-cards.json`; run `npm run assets:share` with an installed Playwright browser and a CJK-capable font for regeneration. The PNGs are delivered directly from `public/social/`.

## Exploration surfaces — 16 October 2026

Context docks are editorial exits, not raw URL lists: source/language badges, a clear destination, a one-sentence purpose and a directional action. Community sources are not labeled official. Use local CSS geometry rather than remote favicons. Pointer highlights are supplementary; keyboard focus and native links remain complete. The fish-name heading is itself a precise hyperlink.

The signal atlas uses a large editorial headline, the actual three-story inventory, local share-card artwork, interest filters, and two direct experiment entrances. Home selected threads and the footer expose it without crowding the global route list.

The sensitivity map uses signed values and a table structure as well as two color families. It has one tab stop among cells, arrow-key inspection and Enter/Space application. Horizontal scrolling is contained on narrow screens. The current/B assumption changes on selection; the user must explicitly pin A to start comparison.

Scene motion is distinct by material: orbital rotation for F1, dimensional signal geometry for pillars, shallow screen-frame depth for Kopi, and pointer glints for contextual resources and atlas cards. Typography has a brief spatial arrival, with no hidden-text dependency. Full interactive instruments stay stable. Reduced motion disables these effects, and JavaScript-disabled pages remain fully readable.

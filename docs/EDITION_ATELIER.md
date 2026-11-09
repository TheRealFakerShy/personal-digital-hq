# Edition Atelier

A bilingual creative tool at `/life/edition-atelier` and `/zh/life/edition-atelier`, extending the existing character-art notebook and original-work exhibition.

## Sources and authorship

The three existing `/art/*.webp` images are the published `artworks` from `lib/art-notebook.ts`. Their original metadata, source files and creative-direction attribution remain intact. The images are AI-assisted FFXIV fan art. Exported compositions retain an AI-assisted fan-art / FFXIV / Square Enix credit. Type-only editions use procedural rings and LJL lettering.

New authored content covers image format, framing and typography; three practical briefs; keeping an image versus an editable design; and source/context links. It introduces no new biographical claims or game-mechanic assertions.

## Editing and delivery

- Three pixel formats: 900 × 1200 portrait, 1080 × 1080 square, 1600 × 900 landscape. PNG density is 1× or 2× in each dimension.
- Three layouts and three palettes, with four examples. Landscape split places text beside the artwork; other split formats stack vertically.
- Full-image contain or bounded cover crop; 0–100 horizontal/vertical framing and 1–2× zoom. Contain ignores crop settings.
- Applied title/caption are distinct from drafts. Limits count grapheme clusters: title 1–64 and caption up to 140. Line breaks render as spaces. Type size fits the available regions using resolved browser fonts.
- Preview and PNG use the same renderer. Guides are preview-only. Rendering waits for images and document fonts; stale asynchronous previews cannot enable export for the wrong state. Image failures retain parameters and allow retry.
- Pinning clones settings and text. Restore a reference before saving it. No new browser storage schema or backend.
- Versioned layout links whitelist artwork IDs and enum/range fields, excluding custom text. First arrival chooses the selected artwork’s default text; later hash changes retain text on the current page. Dedicated language links preserve layout parameters.
- Design JSON includes current settings and applied text, can be downloaded and reloaded, and rejects malformed, oversized or invalid files without replacing the working design. Art files remain supplied by the website.
- PNG encoding failures report failure; successful encoding exposes a retained manual download link in addition to the download action. JSON/clipboard failures expose copyable content.

## Integration

Entrances join Life, Gaming, the exhibition and creative notebook. Each of the notebook’s three individual works also opens the atelier with its matching artwork and suitable format. Reading guides, shared discussion/reading identity, chapter indexes, mega navigation, quick search, Explore/reading catalogue, bilingual metadata and sitemap include the new destination.

All six editorial sections and the default original image/text remain server readable. Controls have stable accessible names, native keyboard operation, theme/focus styling and enlarged-text/small-screen layouts.

## Checks

`tests/edition-atelier.test.mjs` checks geometry, all crop extremes and zoom steps, graphemes and wrapping, canonical links and recipe validation. `tests/browser/edition-atelier.spec.ts` exercises editing, pinned restore, JSON and actual PNG downloads, source rendering, maximal text across 54 combinations, failure paths, both themes/locales/viewport classes and no-script reading.

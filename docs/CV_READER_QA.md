# CV reading and decision room — review record

16 October 2026. Base: merged PR #15, main `e1df6dd3a67d6aeddea9016fb9c82b7cca9b1720`.

## Scope

- Four statically generated CV routes: `/cv/{english,chinese}` and `/zh/cv/{english,chinese}`; About links to both editions.
- Sanitized page previews and a complete text alternative; original source date is always visible. Email/phone line removed before rendering and text extraction. No original PDF or CV download button is published.
- Zoom 100–250%, fit width, page navigation, keyword highlighting, native fullscreen, Escape and expanded fallback. Interface language changes preserve the CV edition.
- Localized Chinese F1 names/acronyms, a choice-led three-condition stress test with exact model handoff, contextual glossary and opt-in official podcast.
- Existing project downloads and owner-only brand distribution remain as before.

## Verification

- Formatting, ESLint (no warnings), TypeScript and static-export build pass.
- 32 static tests pass, including all four CV canonicals, reciprocal language paths, source-text completeness, public contact omission, image signatures and absence of initial third-party iframes.
- Full Chromium suite: 101 tests pass in one run. Covers existing features plus reader navigation, text/find, fullscreen/Escape/fallback, both CV editions and interface languages, decision assumptions/handoff, blocked-player fallback and no-JavaScript reading.
- New surfaces checked at 360, 390, 768, 1024 and 1440 px in both themes and languages: no page overflow or runtime errors.
- Sixteen page/theme/language combinations checked for solid-background text contrast: zero flagged values below 4.5:1 normal / 3:1 large text. Disabled controls and decorative SVG are outside that scan. This is a targeted audit, not a full accessibility certification.
- All eight rendered CV pages visually reviewed as a contact sheet. Reader, About entry, decision room and audio companion reviewed in light/dark desktop and Chinese mobile screenshots. Native fullscreen control uses SVG to avoid font fallback.

## Deployment checks

Preview images/text are technically saveable; this is a reading-first interface, not access control or DRM. The site does not add a PDF SDK, backend, paid API or runtime dependency. About has no external media request from its CV card. Eight local WebP pages total approximately 2.1 MB, lazy-loaded after the first page.

The official episode identity and Apple embedding support are verified from publisher/Apple sources in CONTENT_SOURCES.md. Playback and regional availability were not verified by the research fetcher. The browser test intentionally blocks the iframe and confirms the permanent external link remains available. Check actual playback on the EdgeOne preview; the CV reader and decision tools do not depend on that provider.

Merge remains the owner's squash-and-merge step, followed by EdgeOne production verification.

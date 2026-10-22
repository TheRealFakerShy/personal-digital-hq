# Editorial layout and static preview

Batch 47 starts from PR #46, squash-merged as `0dd8ba71a34645148b6cdd46d2441fcfa694505b`, tree `01c2dd68b64454765872e7bdd49595e208acd1f2`. The merge and exact source baseline were verified. The owner's screenshot shows the previous chapter index stretching across the viewport; it does not independently identify a production build revision.

## Layout repair

The pillar hero already uses `--wide` with internal `--gutter` padding. Several newer modules had no matching width constraint, or only viewport-relative margins. They therefore became wider than the hero's text edges on large screens. The screenshot's chapter index is one example; terms, media and some case modules had the same underlying problem.

`styles/editorial-layout.css`, imported after the existing styles in both language layouts, defines the inner frame as `--content-max: calc(var(--wide) - 2 * var(--gutter))`. Audited standalone children use the smaller of this maximum and their available width minus two gutters, centred with automatic margins. This directly aligns their outer edges with the hero's inner edges at large and small widths, without adding nested gutters.

Affected modules: chapter indexes, reading companions, media shelves, case comparisons, case connections, project fieldbooks, art invitations, decision-theatre entries and pit-wall entries on the four pillar pages. The Explore theatre entry and active reading-route banner use the same alignment. Existing full-width backgrounds, hero compositions, charts, tables, original artifacts and tool canvases retain their own layout.

The chapter index becomes an inset panel with a quiet theme-colour accent, contained shortcuts and grouped native links. Work has four groups: overview, cases/original work, methods/experience, and further reading. F1, Gaming and Life each have three groups appropriate to their content. All forty-two original destinations per language, original numbering, current-section highlighting and native no-script disclosure remain. Groups reflow to two columns and then one; nothing becomes a horizontal desktop-only strip.

Reading companions place the introduction beside the term folder above 1,100 CSS pixels, then stack. Article discussions similarly put explanatory text beside the draft/service controls on large screens. These wrappers do not alter publishing, saved drafts, accounts, backend availability or original wording. Some oversized gaps between pillar modules are reduced, and Learning Network's smaller descriptive text and links become 1rem. Paragraph measures remain bounded while data views keep their space.

## Collection browsing

The Explore directory currently has forty entries. In the default unfiltered view it alternates the six categories, preserving authored order within each category. Work, F1, Gaming, Life, Creative and Tools therefore appear near the beginning. Category selection and text search still inspect the complete collection and retain their existing source order.

- Cards adapt to available width; a compact list offers another way to scan the same titles, descriptions and save controls.
- Hydrated browsing shows twelve records per page, with current range, previous/next buttons and bounded numbered page choices. Changing category or query returns to page one. Layout switching preserves the current filter and page.
- A deliberate page change moves keyboard focus to the named results region and scrolls it into view. Controls and page numbers have accessible names and current state.
- All forty entries remain in the exported HTML and are directly readable without JavaScript. Pagination and layout selection are progressive enhancements. No new storage key, network API, paid service or external embed is introduced.

## Supported static QA workflow

The retained Next development script was incompatible with the managed supervisor's development-server flags. This batch uses the documented **static-directory** entry point of the same supervisor to inspect a copy of the completed public export. The Next application, development script, production configuration and installed dependencies remain unchanged. No alternate server is introduced.

After a successful build:

```sh
node scripts/prepare-static-preview.mjs --destination /workspace/scratch/preview-unique-name
sites-preview start /workspace/scratch/preview-unique-name
```

The helper copies only `out`, requires its index and build-info, refuses existing destinations and symlinks, and keeps the source unchanged. It adds directory `index.html` aliases to the **QA snapshot only**, because the basic static server otherwise lists route-data directories ahead of flat `.html` routes. It writes a local-only static hosting manifest and responsive harness pages at `/qa-390.html`, `/qa-768.html` and `/qa-2048.html`. Each contains an iframe with the stated CSS width and ordinary links to both languages, the directory and a comment example. Native scrollbars reduce the available document width by fifteen pixels in this Chrome environment. These harnesses and aliases are not added to production output or the repository.

Open only `http://terminal.local:4173/` in the cloud browser, through `cua_repl`. Use the matching harness to inspect actual responsive layout, native controls and DOM geometry. Stop the supervised preview after QA. A new snapshot directory is required after a changed build; the helper will not overwrite an old snapshot. Ordinary production routing and deployment still need their own checks.

## Verification

- Formatting, lint, type-check and a fresh production build are checked for this batch; final counts are recorded in the PR.
- All 94 applicable Node/static checks passed: full native-link audit, complete chapter groups, full static directory, intact draft/contact structure and three static-preview packaging tests. The separate owner-only brand-distribution assertion requires private binary source files absent from this checkout and is excluded; the original assertion is unchanged. Public-export boundaries and original public binary hashes are checked separately.
- All 82 browser-free logic checks passed, including exact pagination coverage, bounded page choices, category-order preservation and bilingual group/numbering continuity, alongside existing account/model regressions.
- Actual Chrome QA passed **24 route/viewport combinations**: four pillars × two languages × 390/768/2048 CSS-pixel frames. The tested modules aligned to the hero's inner edges within two pixels, and document width did not overflow. Light and dark themes were inspected; this is not a complete two-theme matrix for every combination.
- The standard desktop page was checked for native chapter disclosure, directory compact mode, next-page range, focus returning to the results region, full-collection `WASH` search and the responsive discussion columns. No comment was published and no account backend was activated.
- The screenshot below records the changed Work index with a visible keyboard-focus outline. It is an internal preview, not a production deployment.

![Work chapter index in the static preview](images/layout47-work-index.jpg)

The authored Playwright browser regressions have not been run as that suite. Real iOS/Android devices, a complete enlarged-text matrix, printing, provider/network availability and mainland/overseas deployment remain outside this batch's verified scope. The static harness checks do not establish accessibility certification or production routing. Public account activation still needs the owner's host, persistent deployment, SMTP and real-service verification.

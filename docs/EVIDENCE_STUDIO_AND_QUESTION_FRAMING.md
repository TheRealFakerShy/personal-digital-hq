# Evidence studio and question framing — 23 October 2026

## Result

The bilingual evidence studio connects the existing Kopi prototype to a later individual reflection and a new website exercise. Visitors choose one of three management questions, assume additional evidence is available, and inspect the next conversation that evidence supports. The seven-input dependency diagram supplements native checkboxes and complete text; it is not the only way to understand the result.

- `/work/evidence-studio` and `/zh/work/evidence-studio`: source-led spread, dated timeline, five-part reflection, interactive studio and onward reading.
- `/life/notes/ask-what-the-data-can-answer` and its Chinese counterpart: a seven-paragraph note about what outlet-week data can answer, and what a more specific decision needs.
- `/life/singapore` and its Chinese counterpart: a sixth scene, under Learning, links the October reflection to the studio. The learning filter now contains three scenes.
- The Kopi case, case connections, directory, quick navigation, reading catalogue, shared discussion paths, feeds and sitemap expose the new material. Life contains thirteen notes.

The new experience adds no package, external API, remote storage or recurring service. Public account/comments configuration remains inactive. Existing account sections and other decision models are retained.

## Source and scope

The owner's `BMS5212_Individual_Assignment.pdf`, current Library version 1, was read from its current file contents. The cover dates it 14 October 2026; Case 1 is on pages 2–4. The cover and those three pages were inspected. The remaining assignment cases are outside this publication. The PDF is not newly exposed as a public download.

Owner provenance: Library file `libfile_7d3b0aba59c88191bd178129dee32de5`, read file `file_00000000df9481f99aafb4a908e93c46`, 372,114 bytes. The website uses a concise citation to the assignment and the existing public Kopi materials, rather than exposing internal identifiers.

Source-supported distinctions:

| Layer | Date | Public treatment |
| --- | --- | --- |
| Individual Kopi branch and group presentation | 7 September 2026 | The individual branch retained 504 outlet-week rows and 15 fields. Product withdrawal and a feasible roster need finer information. |
| Final group prototype | September 2026 | The 3,024 synthetic product records and three submitted screens belong to the group output; they are not presented as the owner's sole work or real deployment outcomes. |
| Individual course reflection | 14 October 2026 | The owner later revisited problem framing, reframing, information gaps, rule changes and display checks. This is retrospective analysis. No grade or verified final-submission status is claimed. |
| New studio and note | 23 October 2026 | The studio is an authored website exercise inspired by the reflection. Its checklist and two-stage gate are not represented as a tool used during the original sprint. |

The note includes the 7 September explanation of the outlet/product granularity gap, the difference between weekly hours and an actionable roster, and the low-base complaint-percentage example. A proposed two-stage approach is phrased as what the owner would try if starting again.

A Google strategy document was also located, but its current title/status remains a review draft. No new Google submission claims or draft financial figures are published here.

## Interaction model

Three questions use a shared pool of seven assumed evidence items:

| Question | Relevant additions |
| --- | --- |
| Outlet investigation | Local context; agreed management rules |
| Labour allocation | Local context; demand by time; staffing constraints |
| Product review | Product-level records; checks on causes; substitution effects |

The starting evidence is explicitly the early synthetic outlet-week dataset. Changing questions preserves the assumed evidence pool. Unrelated additions do not advance the selected question. If something relevant is missing, the studio provides specific follow-up questions. If every listed addition is present, it moves to comparison by an accountable decision-maker and a practical check of effects. This curated exercise does not certify causality, completeness of real-world data or approval of an intervention.

Visitors can pin an in-page version, change conditions and compare four stable fields. The pinned version lasts only on that page. A question brief can be generated as local plain text. Native checkboxes, status text, lists and tables carry the meaningful content; the diagram is decorative to assistive technology.

## Records and sharing

The existing journal now supports an `evidence` record alongside the three previous model kinds. Applied question/conditions and optional reasoning can be saved deliberately, restored, filtered, compared, exported and included in the existing opt-in workspace backup. Existing model and backup behaviour is covered by regression checks.

Public exercise links encode only version, decision and a seven-bit mask in `#evidence=v=1&d=…&m=…`. They exclude record ID, save time and private reasoning. Unknown fields, duplicates, invalid versions, invalid decisions and noncanonical/out-of-range masks are rejected. Imported states discard unrelated properties and canonicalize the evidence ordering. Private journal text/backup exports include reasoning by explicit user choice, as their existing labels state.

## Layout and visual review

The editorial hero uses the existing three original Kopi screenshots as a layered source spread. The dated timeline separates the presentation, later reflection and new exercise. Prose has a narrower measure and adjustable reading size. The desktop workbench has a sticky evidence checklist, animated dependency paths and explicit stages. Narrow layouts stack the controls and contain comparison-table overflow in its own focusable region.

Manual checks used the managed static preview and its authored 390, 768 and 2048 CSS-pixel iframe harnesses. Content viewport/scroll-width pairs were 375/375, 753/753 and 2033/2033. On the phone, the comparison region was 338 pixels wide with a 608-pixel table; the document stayed at 375 pixels. These are emulated layout widths, not a claim of physical-device testing.

Both languages and both themes were inspected across the review. Product selection, the three relevant checkboxes, the ready state, three changed comparison rows, local save/reset/restore, the account journal's new filter and two-record comparison, an English labour share link, the Chinese note and Singapore learning filter were exercised. The shared-copy action reported success. A fresh preview after the final CSS change confirmed the studio chapter heading remains below the fixed header. Screenshot evidence:

- `images/evidence52-hero.jpg`
- `images/evidence52-graph.jpg`

The browser's attempted download returned a download failure and reset its automation session. The exported text is covered by model tests, but successful browser delivery of that file was not verified. This review does not claim a full automated UI, no-JavaScript browser, hover, enlarged-text, reduced-motion or physical-phone matrix. Authored UI tests cover the new save/restore, shared-view and no-JavaScript paths for a supported browser runner.

## Validation

- Formatting, lint and TypeScript checks passed.
- Production static build passed: 86 nonempty public pages.
- All 102 generated-output/static tests passed without exclusions.
- All 94 independently runnable `@logic` tests passed. The new exhaustive case checks cover three decisions × 128 evidence subsets = 384 combinations, including round-trips and irrelevant-evidence invariance.
- Other new model coverage includes malformed links/imports, journal reports, share privacy, explicit backup selection, idempotent backup merging and reading/discussion/hub discovery.
- The complete 95-test logic selection was also attempted. Its sole failure is the unchanged pinned Waline service runtime check: the deploy fixture's `better-sqlite3` dependency could not be installed because Node header extraction failed with `EINVAL` during ownership changes. The pinned SQLite schema was restored and checksum-verified, but that did not resolve the native runtime dependency. The 94-test run excludes that service check via command-line selection; its test was not weakened or edited.
- No public backend, DNS, filing application or production deployment was changed. The review branch is based directly on merged main `09b84e532052a3fb299b2019249067f321cc9f03`; the full original tree, including private brand assets, was recovered with blob-hash verification before editing.

## Follow-through

Continue the source-led exhibition treatment with another approved project, add newly verified 2026 material to the Singapore chapter, and deepen reciprocal links between original work and interactive tools. Public account infrastructure still follows the service-scope and Beijing filing pre-check documented in the existing account plan. Resolve the native service-test environment and run the authored UI/device matrix when that environment is available.

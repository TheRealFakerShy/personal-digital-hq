# Project Loom

Routes: `/work/project-loom` and `/zh/work/project-loom`.

Project Loom expands the fixed delivery-order example into an editable activity network. It is an authored learning tool, not a record of Ronaldo's actual projects or an extension of the original coursework submission.

## Model

- Between one and twelve tasks use stable IDs A–L, editable names and whole durations of 0–20 continuous days. A zero-day task represents a milestone.
- All relationships are finish-to-start with zero lag. Resources are assumed sufficient for concurrent work. There are no calendars, resource levelling, actual progress, costs or probabilistic duration estimates.
- Forward pass: ES is the largest predecessor EF, or zero at a source; EF = ES + duration.
- Backward pass starts at earliest project finish. A sink's LF is project finish; otherwise LF is the smallest successor LS. LS = LF − duration; total float = LS − ES.
- The optional target day (0–300) only changes target margin. It does not change the backward-pass anchor or activity float.
- Critical edges join zero-float activities with predecessor EF equal to successor ES. A topological dynamic-programming pass counts every critical source-to-sink path, including zero-duration paths.
- Reject missing/duplicate/self predecessors, cycles and out-of-range data before scheduling. The editor retains the last valid applied result on validation failure. Removing a draft task removes its connected dependencies when applied.

The default six-task example finishes on day 9. Task C has one day of float. Reducing B from three days to two brings completion to day 8 and creates two controlling paths. Four presets, three experiments and six bilingual article chapters explain these distinctions.

Method reference: [GAO Schedule Assessment Guide, GAO-16-89G](https://www.gao.gov/products/gao-16-89g), especially forward/backward passes, critical path and total float. The examples, interface and implementation are original site content.

## Editing and exchange

Drafts are separate from the applied network. Charts, trial durations, exports and share links use the applied network. A pinned reference is a deep copy of the entire applied project, can be inspected/restored, and is included in downloaded notes. It lasts on the current page only.

Project JSON is versioned and reloadable. CSV includes all task dates and float, with spreadsheet formula prefixes neutralised by the shared CSV helper. Markdown notes preserve the calculation assumptions and optional reference. Failed downloads or clipboard writes expose copyable content.

`#loom=` links carry version, IDs, durations, dependencies and target day. Task names are excluded by default; an explicit checkbox includes them. The dedicated language-switch link preserves the same structure and name preference. Malformed links retain the current valid project. JSON import rejects invalid/cyclic data and files above 32 KB. Nothing is saved to a backend or browser storage by this tool.

The service-planning delivery example has a native link into the loom. It carries that example's current **applied** durations, seven public task names and all dependencies; unsubmitted draft edits remain unapplied. The receiving tool can then change task names, activities and relationships freely.

## Accessibility and rendering

Both locales export a complete default graph, timeline, table, article and source link without JavaScript. Editing enables after hydration. Native task disclosures, inputs and predecessor checkboxes expose the full data. SVG nodes support Enter/Space and move focus to the duration inspector; the separate select offers the same inspection path. Scrollable graph/table regions keep narrow screens within the document width. Theme variables cover light/dark modes; the composition needs no motion.

The feature is registered in Work, its chapter index, reading guides, community/discussion, content discovery, quick navigation, mega navigation and sitemap.

## Verification

- `tests/project-loom.test.mjs`: hand-calculated dates, independent path enumeration across forty deterministic DAGs, all-zero complete DAG path counts, disconnected tasks, task-delay boundaries, validation, geometry, share/recipe round trips and CSV/notes fidelity.
- `tests/browser/project-loom.spec.ts`: atomic edits, invalid-cycle recovery, keyboard inspection, task limits/removal, zero-day milestones, target margin, real file downloads/import, pinned notes, private-by-default links, language switching, malformed links, service-example transfer, download fallback, 125% text in desktop light/mobile dark, and no-script reading.
- `tests/service-planning.test.mjs`: native bridge export preserves all seven default tasks and their dependency structure in each locale.
- Existing route, guide, navigation, reading-sharing and editorial-layout checks cover the expanded discovery surfaces.

The local export was verified with two Next build workers to fit this Windows environment. The local worker setting, filesystem retry preload, browser executable configuration, screenshots and build output are QA-only and are not part of the repository change.

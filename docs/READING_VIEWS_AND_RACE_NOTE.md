# Reading views and race note — batch 35

## New writing and source basis

`after-the-chequered-flag` is a retrospective Life note written on 19 October 2026 (Singapore time), not a dated race report. Both editions contain six paragraphs and an original abstract SVG. Its factual basis is the owner’s direct requests for full race reviews after missing live coverage due to class or other commitments; his questions about a medical car, spray and visibility during a rain delay; and requests to explain championship scenarios and small probabilities. These requests are present in the conversation context. No event name, season result, driver statistic or assistant-generated probability is carried into the note. Personal-context retrieval also returned racing-fiction material; that material was excluded.

The note links the existing strategy study and lap explorer. It is included in the existing dynamic note routes, sitemap, quick navigation, content directory, reading list and homepage latest-four selection. The classroom tower remains in the full journal; its place in the latest-four homepage grid is taken by the newer note. Existing article text and dates are otherwise preserved.

## Journal view links

The new share button serializes `note-topic`, `note-q` (at most 160 UTF-16 code units) and `note-order`. Only valid themes and orders are restored. Shared URLs use the public site origin, correct language route and `#field-notes`; other query parameters are not copied. Search stays local. Typing does not write search terms into browser history or call a remote service. The button explains that an explicitly copied link includes the search terms.

Clipboard failure exposes a read-only, selectable URL. Changing any filter clears old feedback, and an in-flight clipboard result cannot repopulate feedback after the filter changes. Back/forward navigation restores a supplied URL view. Without JavaScript, all journal cards remain available with disabled controls; the pre-existing print rule expands all cards.

## Fishing notebook review

The existing local notebook now supports bilingual keyword search (fish names, outcome names and notes), five outcome filters and chronological/reverse-chronological order. Tokens are normalized for full-width input; every token must match. Search and sorting return a new array and never change stored entries or JSON/CSV export contents.

Outcome buttons show counts across the chosen fish scope, including observation notes. The result count shows the intersection with search and outcome. Empty-result wording is distinct from an empty notebook. These are counts of saved entries, not estimates of catch probability or one-record-per-window statistics. Import, export, deletion, undo and browser storage remain in place; storage schema version stays 1. The owner’s four-target snapshot and published Skyfrond narrative are unchanged. The record link opens the existing details and focuses the notebook section.

## Detail corrections

- The English Life introduction separates “a classroom tower” and “interface details” with the missing comma.
- Homepage note cards now have a divider between rows, no outer right edge on column two, and no bottom divider after the last row. At mobile widths, all intermediate cards have bottom dividers and the final card does not.
- New notebook review labels and entry prose use a 1rem baseline, responsive controls and visible keyboard focus.

## Validation and limits

Production build, lint, typecheck, format and diff checks are recorded in the PR. Pure URL and filtering logic can run through Playwright’s test runner without starting a browser or preview server. Added UI regression checks cover clipboard fallback, restored filters, notebook review and row dividers, but they are not claimed as executed when the managed browser is unavailable.

The scratch checkout was reconstructed from the latest GitHub source snapshot. All source text and public binary assets were checked against Git blob SHAs. Two owner-only brand binaries in `design/brand/` could not be materialized through the text-only GitHub connector; their original tree entries are retained unchanged in the remote overlay. The unrelated local brand-kit-existence test is excluded from this run. Public-brand download exclusion, existing favicon/project-download presence and links are checked independently. No substitute files are created.

No new dependency, account, paid service, third-party request or backend is added.

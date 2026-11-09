# Season Run-in

An original bilingual website extension at `/formula-1/season-run-in` and `/zh/formula-1/season-run-in`.

The case connects a hand-calculated fictional season finish, an editable two-driver run-in, three interpretation essays, three follow-up experiments, three existing racing articles and the scoring method. The owner’s personal competition history or actual current F1 standings are not asserted.

## Scoring reference

FIA 2026 F1 Regulations, Section A (General Regulatory Provisions), Issue 02, 27 February 2026, A2.2.1–A2.2.2. The official PDF was inspected on 9 November 2026:

https://www.fia.com/system/files/documents/fia_2026_f1_regulations_-_section_a_general_provisions_-_iss_02_-_2026-02-27.pdf

Only the declared full-points scales are used. This is a fixed teaching template rather than a claim to implement every current championship regulation. No live data, shortened-distance points, dead heats, penalties, bonuses or countback. A and B compare against one another; further title contenders are outside the model.

## Model and state

- Starting points: two integers, 0–1000.
- One to eight ordered sessions, each race or sprint.
- Classified positions 1–22; 0 represents any zero-point result. Positive positions cannot be duplicated within a session. Choosing an occupied position visibly resets the other driver to zero.
- Per-session awards, cumulative totals, gap and remaining maximum first-place awards are calculated directly.
- A strict lead greater than the remaining cap is beyond reach on points. Equality stays open; final ties explicitly require countback.
- The 11 × 11 matrix varies one chosen session with all other results fixed. P1–P10 plus zero span all score outcomes. Ten impossible same-position cells are disabled; zero/zero is valid. The matrix is a set of outcomes, not probability mass.
- Version 1 parameter hashes validate lengths, types, ranges, session count and distinct positions. Dedicated language links preserve the current scenario. No new browser storage schema is introduced.
- Pinning clones the entire scenario. Markdown contains complete current/pinned assumptions and boundaries. CSV gives every applied session and cumulative result. Clipboard/download errors expose copyable content.

## Discovery and accessibility

Both routes share reading/discussion identity. F1 overview and its chapter index, pit-wall onward links, mega navigation, command search, Explore directory/reading catalogue, article guide and sitemap include the new destination.

All default prose, scores, table and method are server rendered. Native inputs, explicit labels, focus styles, reduced-motion-independent presentation, theme tokens, controlled table overflow and print styling support reading and operation.

## Verification

`node --test tests/season-run-in.test.mjs` checks hand-calculated results, every feasible matrix cell for every default session, strict boundary cases, validated links, cloning and exports. `tests/browser/season-run-in.spec.ts` exercises controls, row limits, history/language restoration, actual downloads, failure fallbacks, small/large layouts at enlarged text and no-JavaScript reading.

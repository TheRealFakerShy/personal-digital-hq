# UpClose: source-led case and Singapore reading extension

29 October 2026. Base: merged PR #78, remote main `d440b3b103a08e86247eb65bc0d617855ca435b2`. Deliver through a new PR; the owner handles squash merge and branch deletion.

## What changes for a reader

UpClose adds a substantial original-project case to Work rather than another standalone calculator. A reader can move from the team's career-exploration problem to its survey, design responses, six-stage service and three programme formats, then prepare a conversation of their own. The accompanying seven-paragraph Life note connects that project with the ordinary question of what a job title leaves out.

New routes:

- `/work/upclose` and `/zh/work/upclose`.
- `/life/notes/beyond-the-job-title` and its Chinese edition.

The case has seven evidence cards containing ten separately labelled observations, six journey stages, and Sprint / Deep Dive / Reform comparisons. It preserves source page and table locators. Its opening identifies the work as a seven-person course-team concept. No unverified individual section ownership, real service uptake, pilot outcome or employment result is claimed.

## Source fidelity

The case was checked against the owner-supplied 32-page `BMS5513_Group_5_Final Report.pdf`, particularly §§1.2–2.1, §3.1 and Appendix 2. Report creation/receipt is not described as a verified submission, grading or launch date. The full PDF, student numbers, other team members' identities and respondent-level material are not included in public assets.

- Fieldwork: 19–24 October 2026; 69 retained submissions.
- First-hand-insight item: 68 valid answers. Six did not know whom to contact; three tried without a response. The latter is 4.4%, using the actual item denominator.
- AI: the Comfortable category is kept separate from Only with my approval. Summarising notes is 54/69; judging career suitability is 27/69.
- Sample: six aged 18–20, 58 aged 21–26, five aged 27 or older. The case distinguishes the proposed target group from the actual sample.
- Formats: 2×3, 3×2 and 12×1 hours. Preferred-format counts are 26, 30 and 13; preference is not treated as proof of effectiveness.
- Multi-select percentages remain independent proportions, rather than parts of a normalized total.

The illustration is newly authored code using the report's navy/orange palette. It is labelled as a website illustration. The external MVP address is retained from the report; the web reader could not inspect it, so no current signup or operational-service claim is made. Details are recorded in `docs/CONTENT_SOURCES.md`.

## Website extensions and continuity

The evidence view filters by experience, access, trust, AI and privacy. It renders all findings without JavaScript. The conversation brief lets a visitor choose a focus and reference programme, add a career label and a question, then copy or download plain text. Inputs are bounded to 80 and 300 characters, rendered as text, never automatically submitted, and cleared on refresh. Clipboard failure has an explicit download fallback. No new backend, paid API or storage schema is introduced.

The case joins the Work entry and native chapter index, section mega-navigation, full-site catalogue, command search, reading list, shared discussion identity and sitemap. The note joins the journal, bilingual reader, feeds and offline anthology. Singapore gains a source-grounded project scene. Existing F1, gaming and PRISM content is retained.

The expanded regression checks also revealed a navigation initialization race: a native disclosure could be opened before hydration and then immediately closed by the first pathname effect. That effect now dismisses disclosures only on an actual pathname change. A test delays application JavaScript, opens the native menu and checks that it stays open through hydration.

## Validation

| Check | Result |
| --- | --- |
| Production build and export verification | Passed; 112 nonempty public pages |
| Targeted browser and logic regression, seven spec files | 56 passed |
| Full static test suite, including PRISM | 159 passed, 0 failed, 3 skipped |
| TypeScript | Passed |
| Lint of all changed TypeScript / TSX / MJS files | Passed without warnings |
| Changed-file formatting and Git whitespace check | Passed |

The three skips remain the Windows limitations recorded in the design batch: two POSIX child-signal tests and one junction-creation test. No unrelated PRISM source or data is changed; its existing repository-wide formatting and lint baseline is documented in `DESIGN_RESEARCH_20261029.md`.

Browser coverage includes source denominators and original programme totals, both languages, full catalogue discovery, evidence filtering, bounded text, copied and downloaded content, clipboard failure, clearing a brief on refresh, note continuity, 375/768/1440 px reflow at enlarged text, complete no-script content, journal/print behavior, native menus and the pre-hydration disclosure race. Four visual combinations were inspected: Chinese Glass/dark desktop and mobile, English Editorial/light desktop and English Signature/light mobile, including the hero, evidence and brief areas. This is targeted coverage rather than a claim that every browser spec in the repository was run.

The existing optional offline production-export transport was used because loopback networking is unavailable. It checks the real generated application files and preserves no-script contexts; it does not replace application behavior with mocks. The local-only Windows build shim retries transient recursive directory-creation errors and accepts an existing directory; production configuration is restored afterwards. Physical-device and Safari/Firefox coverage remain outside the verified environment. The batch creates a PR and does not merge or deploy it.

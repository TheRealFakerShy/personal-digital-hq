# Negotiation Rehearsal — 24 October 2026

Adds `/work/negotiation-room` and its Chinese edition: a playable extension of the existing El-Tek reflection and Offer Studio. It is an authored fictional poster commission, not an AI chatbot or a reconstruction of the classroom outcome. There is no new API, account service, storage write, paid service or dependency.

## Model and interaction

Each scenario permits three distinct questions and up to three proposal rounds. A round contains one or two different packages, each chosen from the existing 5 × 3 × 3 Offer Studio space. The designer knows their own scoring rule and floor (55); unsafe packages, duplicate pairs and invalid options cannot consume a proposal turn. Questions and proposal rounds remain in chronological order.

| Scenario | Client model | Client floor | Maximum days | Maximum fee | Jointly acceptable packages |
| --- | --- | --- | --- | --- | --- |
| Before opening week | Balanced | 60 | 7 | S$280 | 3 |
| Room for another version | Revision first | 70 | 14 | S$280 | 4 |
| Is there an overlap? | Balanced | 80 | 7 | S$160 | 0 |

The client selects the acceptable package with the higher client score; ties select the first package. Acceptance requires both score floors, the delivery limit and the budget limit simultaneously. A session ends on agreement, three rejected proposal rounds or the designer's voluntary ending. Terminal sessions reject further questions/proposals. The review reveals every score contribution, hard constraint and all 45 candidates. The empty-intersection scenario is intentional; no agreement is also a result worth inspecting.

The download contains the full questions, replies, proposals, acceptance/refusal responses, both scores, model version, rules and up to 600 characters of optional reflection. It is generated on request and is not silently persisted. Reloading or leaving the page clears the in-memory conversation.

## Content, source and reading paths

The historical starting point remains the already-reviewed team paper *BMS5413 Intergroup Negotiation Analysis*, concerning the owner's three-person seller-team participation in the 28 January NUS El-Tek exercise. The later poster scenarios and responses are explicitly separate examples. The role, internal alternative, opening terms and team reflection are unchanged.

The El-Tek case gains a six-stop native reading guide and three present-day follow-up questions: the interest behind restrictions, relative priorities and comparing complete packages. These are proposed questions written for the website, not dialogue attributed to the classroom. Offer Studio, the Work navigator's negotiation route and the full-site Work feature link into the rehearsal; the rehearsal returns to the source case, the score workbench and Bugis. Singapore's existing classroom scene now mentions both forms of practice. The new page joins directory/search, saved reading, shared discussion/draft identity and sitemap without changing the Work overview's nineteen-section count. The existing project-list scrollbar is thinner and less prominent.

## Verification

Validation: a clean production build exports 100 public pages. All 110 static/export checks, ten targeted logic tests, TypeScript, ESLint, formatting and diff checks pass. A reused local Turbopack persistence-cache parse error was resolved by rebuilding from the generated cache-free state. Static checks verify both languages, three complete no-script model tables, 45 rows per table, chapter anchors, canonical URLs, sitemap, reading/discussion identity and reciprocal discovery. The pure model tests check exact feasible sets, question idempotence, invalid/unsafe/duplicate proposals, first-package acceptance, client-score selection and tie handling, event order, input copying, three-round termination, voluntary exit, bounded reflections and refusal text in exports.

Manual browser checks cover a Chinese timing rejection followed by two-package agreement, a zero-feasible-package scenario with voluntary ending, an English mobile revision-first agreement, own-floor submission blocking, complete 45-row review tables and reset/review focus. English light-mode and Chinese dark-mode/125%-text 390px harnesses show 375px client and scroll widths. The final build completed the two-package conversation and downloaded a real text file; inspection confirmed the timing refusal, package-B acceptance, all score contributions, model version and test reflection. The El-Tek chapter jump and keyboard disclosure also work. Screenshot: `docs/images/negotiation-rehearsal62.jpg`.

Browser coverage uses managed preview and responsive iframe harnesses, not real devices. Full automated UI, print and disabled-script runtime checks are not claimed; exported no-script models are checked statically. The owner handles branch cleanup. Squash merge and actual production revision are verified separately.

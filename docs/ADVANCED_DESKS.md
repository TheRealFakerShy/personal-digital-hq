# Cross-pillar decision and record tools — 20 October 2026

## Scope and provenance

This batch extends the merged PR #39 tree (`39c1730b1370`). Work, F1, Gaming and Life each receive new material. It preserves the current static EdgeOne deployment and optional independent comment-service plan. There is no new dependency, API subscription, account, server host or paid resource. The public comment-service URL stays empty.

## Work: Decision Theatre episode 02

The service-planning case now includes a seven-activity delivery exercise: scope, interface, collection point, operating instructions, joint testing, handoff rehearsal and release. It is a new fictional example, not the original Bon Appétit schedule or a historical outcome.

A forward pass computes early starts/finishes; a backward pass computes late starts/finishes from the modelled project finish. Total float is late start minus early start. Finish-to-start dependencies, zero lag, positive integer durations and day-zero elapsed time are explicit. Resources, calendars, progress, uncertainty and resource levelling are outside this calculation. Float on connected activities is not additive.

The default finish is day 12. Increasing site preparation from three to seven days moves delivery to day 14, consuming its original two days of total float first. Presets and a validated seven-duration editor preserve applied results on invalid input. A native HTML Gantt view, selected-activity explanation, complete early/late table and CSV remain connected. Every zero-float branch is retained; the UI does not imply a unique critical path.

The Work entrance and Kopi episode link to this second episode. The original case, cost chapter and EVM desk remain intact, with the new exercise added to its reading guide.

Method checked against PMI's original conference paper:
https://www.pmi.org/learning/library/critical-path-method-calculations-scheduling-8040

## F1: multi-scenario pit wall

New bilingual route: `/formula-1/pit-wall`. Three plans (stay, early pace, sustained pace) are compared under three authored conditions (favourable, traffic, faster fading advantage). None is a real compound, team, measured calibration, race prediction or assigned likelihood.

Each response uses the existing linear strategy model. All six tyre-response parameter sets are published in a table. The stay-out baseline is zero relative time; stop values subtract the common initial gap, so both tables and curves compare against the same baseline. Lap zero includes the full pit loss. Negative later advantages are possible under the stated linear assumption. Rival responses, overtakes, safety cars, weather and tyre failure are not simulated.

Regret is the difference from the best plan in the same condition. Maximum regret is computed only across the selected, nonempty set of conditions. Ties and strict dominance use a small numerical tolerance. Lower maximum regret is one decision criterion, not a promise of a faster race or a lower worst finish. No expected value, win rate or compound claim is manufactured.

The desk has validated horizon/pit-loss inputs, selectable plans and conditions, complete outcome/regret tables, lap curves with patterned lines and a textual summary, CSV, a bounded versioned share link, clipboard fallback and exact handoff into the existing strategy desk. The share link contains only public experiment settings. State is session-only unless a reader copies a link or export. It is not a new saved-workspace data category.

Entry cards are server components, so opening the pillar or existing strategy article does not require the whole new interactive desk. The new route is registered for both-language comments, local markers, collections, directory, quick navigation and sitemap.

Official contextual reading about pit-wall coordination:
https://www.formula1.com/en/latest/article/anatomy-of-a-pit-stop-how-do-f1-teams-service-their-cars-in-less-than-two.5p9LNdd8XJdvP4mRsXoGsB

## Gaming: read the record before inferring a rate

The fishing notebook now has a review panel using the existing fish/outcome/search filters plus an optional inclusive UTC calendar range. It counts outcomes, dates with records, written notes and per-fish outcomes, with a full table, daily listing and CSV. Empty and invalid ranges are distinguished. Source entries are not modified.

These are saved-entry counts, not cast, trip or window denominators. Multiple records can describe one outing; unrecorded experiences are absent. The interface therefore makes no catch-rate or causal claim. The expanded field guide separates setup, bites/slips and the next adjustable preparation step. Plague Inc. and CatLife also get a new review section without inventing new progress or playthroughs.

The reading-marker root is now the complete route content, excluding the separate discussion and marker controls. It no longer selects the first nested fish article. Fish headings have stable shared-language IDs. A fish-heading link restores its relevant list/filter and focus, including a fish outside the initial rows. Empty fish filters can still save a page-level marker.

## Life and continuous discovery

A new seven-paragraph bilingual note, “同一时刻，各有各的日常。” / “One moment, different ordinary days.”, links already-public Singapore, Beijing, Ithaca and Bloomington context with walking, air questions and the observatory. Its abstract twin-clock SVG is original code artwork. No new trip, photograph or private incident is invented.

There are now ten Life notes and six curated reading trails. The new trail connects F1 assumptions, service delivery and everyday cities. Existing race-note continuations point into the new pit wall. The Home regression now checks four distinct working featured cards and access to the complete index, rather than freezing a particular historical selection forever.

## Comment-service maintenance

The prepared Waline wrapper treats forwarded SIGTERM/SIGINT shutdowns as success when the child exits by that signal, retains explicit exit codes and still treats unexpected termination as failure. Tests use real subprocesses with a small local fixture child, not an installed/running Waline application. No live account, database schema compatibility, mail, moderation or global connectivity is verified by these fixtures.

## Validation boundary

Run formatting, ESLint, strict TypeScript, production export, all applicable Node/static checks and browser-free logic tests. New regressions check independent critical-path chain totals and float consumption, exact outcome sums, same-condition regret, share rejection, strategy handoff, UTC range boundaries, CSV escaping, discovery and graceful process shutdown.

Seven browser scenarios are added for F1 editing/handoff, delivery validation, fish bookmark restoration, date-filtered reviews and three viewport sizes across both languages/themes with enlarged text. The managed control-browser capability remains unavailable; these scenarios are not executed and no browser, responsive or visual pass is claimed. No preview server or browser installation is used.

The inherited private-brand ZIP check is excluded only because that owner-only binary is unavailable in the recovered local checkout. Public download boundaries, original public binary hashes and unchanged remote private blob entries are checked separately. The final PR records exact validation counts and source-tree equality.

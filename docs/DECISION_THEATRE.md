# Decision Theatre, episode 01 — Kopi & Co

## Delivered experience

The bilingual route `/work/decision-theatre` has five stages: brief, outlet choice, evidence, next step and review. The visitor chooses a focus, investigates one of three source samples, opens optional material panels, chooses an action and can add a local note. Review connects the action to the next evidence check; changing the comparison lens orders the same three samples differently. There is no total score, timed penalty, forecast profit or claim of a universally correct intervention.

Copy and JSON export are explicit actions and include the visitor’s note. The episode itself does not save run state or notes to storage, send a request or call an AI provider. Refreshing clears the run. The existing “read later” control can separately save the route. Reopening the same outlet retains choices and notes; switching outlet clears dependent evidence/action/note state, and switching focus clears the old action and reasoning. Stale asynchronous clipboard feedback is discarded after changing state.

The complete reading edition uses native details and semantic tables. All source evidence is server-rendered, and the initial controls are disabled before hydration. Focus moves to the stage heading after an explicit transition. The original group submission and contribution account remain separate, with direct return links.

## Source and extraction

The existing, unchanged `public/work/kopi-and-co/prototype.html` contains the Group 1 final synthetic CSV. The new build-time script parses that literal as JSON text; it never executes the submitted JavaScript. It checks 3024 records, 22 columns, 42 outlets, 12 weeks and six product rows per outlet-week. Repeated outlet totals are checked for consistency across all 504 outlet-weeks.

`lib/kopi-theatre-data.json` contains three deliberately selected contrast samples: KL04 Bukit Bintang, SG14 River Valley and SG24 Mapletree Business City. In the final data week they lead, respectively, on complaint rate, waste share and low sales per labour hour. This is purposive sampling for the exercise, not a representative sample or a reconstruction of the original multi-rule shortlist. It retains the last four outlet weeks and six final-week product rows for each sample. The original data week ends 30 August 2026; it is not a live business feed.

Derived measures preserve the source definitions:

- complaints / transactions × 1000;
- waste cost / sales × 100;
- SGD sales / labour hours.

A zero or invalid denominator stays unknown. Display uses two decimals; ordering uses the unrounded measure. Complaint and waste rates sort descending; productivity sorts ascending. The original prototype additionally uses rule priority, comparisons and persistence and remains linked for that fuller analysis.

The product-row panel shows distinct product sales beside the repeated outlet-week total. The latter is counted once by outlet/week, rather than summed six times. The snapshot records the submitted HTML’s SHA-256; the extraction check detects drift from that source. Regenerate with `node scripts/prepare-kopi-theatre.mjs`; verify with `--check`.

## Attribution and editorial work

The CSV and original prototype are shared group-submission artifacts already published on the site. The task sequence, sample selection, explanations, portal artwork, review text and links are new site work. They do not claim that the group submitted this episode, that the owner solely authored the original prototype, or that the illustrated actions happened at real outlets. The personal V0 dataset and its different outlet identifiers are not merged into this sample.

The later episode focuses on one investigation priority. It does not replace the original three-business-decision brief. Changing labour hours still needs staffing/shift/service evidence; withdrawing products needs sustained product data, comparators and explicit rules. The feedback describes evidence needs, not an invented operational outcome.

## Ongoing improvements delivered alongside the flagship

- A native SVG LJL exhibit entrance links Home, Work and Explore to the episode and original case. It is the first entrance, not a claim that a full 3D exhibition is complete.
- Kopi gets a direct near-top episode link. Each of the three Work comparisons gets its corresponding tool link.
- Existing three-card material guides remain; new continuation links connect Kopi to its episode, requirements to rule/handoff review, and CUSD to the individual life-cycle report.
- A fourth saveable reading trail connects the episode, group artifact and rule comparison. Trail layout becomes two columns on desktop, one at smaller widths; existing routes remain.
- Directory, quick navigation, canonical metadata, sitemap and reading-list discovery include the new episode.

## Validation boundary

Run the extraction check, lint, typecheck, production export, formatting, source-tree checks, static route/provenance checks and browser-free logic regressions. Added browser scenarios cover a complete run, focus, reconsidering choices, report export, clipboard fallback, native no-script reading and responsive layouts. The current managed browser entry point is unavailable; plugin discovery did not find an installed compatible browser. Do not count those UI scenarios as executed or claim visual verification.

One unrelated existing static test requiring a local owner-only brand ZIP remains excluded after the earlier checkout recovery. The remote private brand entries remain unchanged. No new dependency, paid service, API, backend or publication of private source documents is introduced.

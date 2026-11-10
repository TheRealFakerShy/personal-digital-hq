# Bayes Lens

Routes: `/work/bayes-lens` and `/zh/work/bayes-lens`.

Bayes Lens adds an original binary-event experiment to the existing Evidence Studio. The original notebook asks whether material supports an action; this tool inspects how a signal changes a probability and how two error costs change a response. Four work, gaming, F1 and everyday-life presets are explicitly hypothetical, with no empirical claims about the owner, a game, a race or a weather service.

## Calculation

Inputs are whole percentages for base event rate, hit rate and false-alarm rate (0–100), two common-unit error costs (0–100), a positive-signal posterior target (1–99), and the selected signal state.

For an expected population of 10,000 cases:

- TP = base × hit; FN = base × (100 − hit).
- FP = (100 − base) × false alarm; TN = (100 − base) × (100 − false alarm).
- Positive-signal posterior = TP / (TP + FP); no-signal posterior = FN / (FN + TN).
- A group with zero mass has an undefined posterior, conditional mean loss and action. UI values remain explicit blanks; the diagram uses an empty lower bar.

Every count is an integer under these percentage inputs. The top mosaic uses exact area proportions for the whole population; the lower bar normalises the selected group. A narrow region is not artificially enlarged. The exact table is available alongside the drawing.

Conditional mean response loss is the selected group's no-event proportion times the false-response cost; waiting loss is its event proportion times the miss cost. Numerator comparisons use exact integer products. The threshold is false-response cost divided by the sum of both error costs. If both costs are zero, the threshold is undefined and all feasible actions tie.

The policy table exhausts the four deterministic mappings from a binary signal to a binary response: always act, never act, act only with a signal, and act only without one. Losses apply to all 10,000 cases. Correct actions cost zero in this model. It includes inverted signals rather than presuming that responding to a positive signal is always useful.

The inverse target holds base and hit rates fixed. For positive posterior target τ, false-alarm rate must be at most `prior × hit × (1−τ) / (τ × (1−prior))`, capped at one. Zero true-signal mass is explicitly unattainable. At prior one with a nonzero hit rate, any false-alarm rate works. The suggested whole-percent setting is the largest supported integer not exceeding the continuous bound.

Further source: [NIST Engineering Statistics Handbook: Bayesian methodology](https://www.itl.nist.gov/div898/handbook/apr/section2/apr1a.htm). The article links its Bayes-formula discussion. The binary examples, loss model, target calculation and exercises are original site content; no prior-distribution fitting, confidence intervals or repeated-evidence independence model is implemented.

## Experience and records

- Four example parameter sets, native keyboard controls, signal/no-signal inspection, exact counts and losses, a base-rate curve with a selectable table, inverse targets, and complete pinned-reference restoration.
- Reference state is copied by value. A reference lasts on the page; Markdown exports preserve both full settings and calculations. Share links and JSON preserve current settings only. CSV retains all four expected cells and every input.
- Versioned imports and `#bayes=` links validate all fields, canonicalise known keys and reject excessive input. Invalid data retains the current calculation. Clipboard/download failures expose copyable content. Generation tokens invalidate stale asynchronous work.
- No probability settings are written to account or browser storage. The separate existing cross-domain route's observation notebook keeps its established browser-local saving and handout behaviour.
- Complete default article, population drawing, counts, policies and comparison table export without JavaScript. Controls enable after hydration. Wide data regions are keyboard-focusable; exact tables supplement all colour encodings. The tool needs no animation.

## Content and existing pages

Six bilingual chapters cover a hand-calculated base-rate example, the lab, three interpretations, three practical exercises, four connected domains, and formulas/assumptions. Work gains a visual entry and chapter link. The existing Evidence Studio gains a native onward link.

A new `signals` deck extends the cross-domain workspace with Work/Bayes Lens, F1/Telemetry, Gaming/Raid Desk and Life/City Observatory. It is appended so the previous default deck remains unchanged and existing note keys remain stable. Both locales, handouts, community registration, directory, quick navigation, mega navigation and sitemap include the new paths.

## Verification

- Model tests check hand calculations, population conservation and total-probability identities across all supported base rates with representative signal rates, event/signal complement symmetry, uninformative and inverted signals, independent enumeration of policy losses, exact conditional comparisons, inverse-target feasibility/maximality, null/tie boundaries and export/recipe fidelity.
- Static checks cover bilingual metadata, default results, complete chapters, sources, native entrances and the appended cross-domain deck.
- Browser checks cover keyboard inputs, both signal groups, base-rate table application, inverse target adoption, zero-cost ties, impossible groups, inverted signals, reference restore, real JSON/CSV/notes downloads, import rejection, clipboard/download fallback, parameter-preserving language switching, and the existing route's saved observation and handout.
- Desktop light and mobile dark are checked at 125% text with no document overflow, plus a no-script mobile edition.

The existing local two-worker Windows build wrapper and offline-export browser transport are QA-only. Their configuration, screenshots, helper scripts and build output are excluded from the repository change.

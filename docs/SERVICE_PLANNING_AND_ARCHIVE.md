# Service planning notebook and archive — 18 October 2026

## Evidence and content

Read-only source: `Team8_BonAppetit_SYSEN5930_Assignment5_Word`, native Drive document. The file title says Assignment 5 while the body header says Assignment 4. The public notebook refers to the source filename and **Part 5**, without assigning a definitive submission number/date.

The section heading explicitly attributes Part 5, Cost Management Plan, to Jinglin “Ronaldo” Li. It discusses a food/grocery-delivery proposal combining fixed delivery points and nearby collection, with unmanned delivery as a possible extension. Other sections cover labour rates, duration estimates, time-phased budgeting and a baseline diagram; those are team work, not newly claimed individual authorship.

The owner's section questions whether the original budget can support the proposed scope, then expressly assumes an expanded budget. It discusses earned-value measures, variance investigation, fortnightly reporting and quarterly review. The public narrative preserves these as planning assumptions rather than actual investment, service operation, savings or measured results. It does not reproduce speculative amounts, questionable variance thresholds, or the source's conflation of a 95% confidence interval with ±5% tolerance.

Roles and course context were also checked against the existing August 2026 CV. Original CV assets and all raw coursework remain unchanged. Private Drive links, student identifiers and full reports are not published.

## Educational experiment

This is a new 2026 fictional demonstration, not the original project's dataset or a reconstruction of its financial history. The total budget (BAC) is fixed at 100 arbitrary budget units. All inputs describe the same cumulative reporting point:

- PV: budgeted value of planned work, 0–100.
- EV: budgeted value of completed work, 0–100, weighted by the agreed work budget rather than physical item counts or money spent.
- AC: actual cost, 0–200; exceeding the total budget is allowed.

CV = EV − AC; SV = EV − PV; CPI = EV / AC; SPI = EV / PV. Zero denominators produce an undefined ratio, displayed as a dash. Definitions and formulas were checked against the NSF EVM Gold Card and DOE EVMS Gold Card. No date, final-cost or causal forecast is made. SV uses budget units, not days; SPI can equal 1 at completion even after a late finish.

| Preset | PV | EV | AC | CV | SV | CPI | SPI |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Low spend, slow progress | 60 | 30 | 25 | 5 | -30 | 1.2 | 0.5 |
| On plan, higher cost | 60 | 60 | 80 | -20 | 0 | 0.75 | 1 |
| More done, more spent | 60 | 75 | 65 | 10 | 15 | 75/65 | 1.25 |
| Before work starts | 0 | 0 | 0 | 0 | 0 | undefined | undefined |

The bars use a common scale of max(100, AC), labelled in the UI. Invalid, blank, negative, over-limit and more-than-two-decimal inputs hide current results and identify the affected fields. Pinning copies a valid snapshot; later edits/presets leave that snapshot intact. Reset clears the comparison and restores the first scenario. The comparison is held only in page memory.

Primary references:

- https://www.nsf.gov/od/ori/evm-gold-card
- https://www.energy.gov/projectmanagement/articles/earned-value-management-system-evms-gold-card

## Discovery and narrative

New bilingual `/work/service-planning` routes include a chapter guide, reading settings, save-for-later, source context, and links to CUSD and requirements/acceptance. Work gains an entry and the service fieldbook card links into the new chapter. The fieldbook's previously city-specific onward-link wording now fits all project notebooks.

Home and About share a three-card original-work archive: CUSD, city systems and service planning. This adds concrete routes from the profile to the underlying work without replacing the existing selected threads, tours or CV. Content directory, quick navigation, reading catalogue and sitemap discover the new notebook.

## Technical scope and QA

No dependency, backend, API, paid service or account is added. The model runs locally. Static HTML retains the default result; print keeps results, sources and any pinned comparison, while hiding inputs. Native labels/buttons, keyboard controls and reduced-motion behaviour are supported.

The PR records build, lint/type/format, static checks, independent model vectors, browser behaviour, accessibility fallbacks, route/discovery regression and visual review results.

# Bike objectives and source reading — 23 October 2026

## Purpose and provenance

PR #47 is merged at `f6e15e9e89243`. This batch deepens the existing city-systems case and three-station experiment. The coursework's recorded implementation issue—unconnected unmet-demand penalties and zero relocations—provides the question, not the numerical inputs. The three fictional scenarios, cost prices, exhaustive solver and sensitivity analysis are present-day site demonstrations. The original report, source attribution and incomplete-implementation qualification remain intact.

Entry: `/work/urban-systems#bike-objective-title`, with `/zh` for Chinese. The existing article guide includes the new heading. The existing directory entry and Work invitation now describe the richer experiment. Discussion and saved-reading identity stay attached to the existing urban-systems article.

## Functionality

- Preserve manual rebalancing, phases, undo, all three demand situations and the original lexicographic reference (minimise requests left unmet, then moves).
- Apply integer unit prices from 0 to 100 for relocation, unmet rentals and unmet returns. Invalid or unapplied input retains the last applied result. Presets compare `1/4/4` with `12/4/4`.
- Enumerate all **61** integer allocations of twelve bikes to three eight-dock stations. Minimise relocation count × relocation price + rental gaps × rental penalty + return gaps × return penalty. Enumerated candidates use the minimum number of direct transfers. The manual plan charges every planned transfer, including backtracking.
- Show relocation-only omission, the combined optimum with its cost decomposition and full tie count, and the current manual plan. Ties select fewer moves, fewer total unmet requests, then smaller A/B counts; no unique-optimum claim.
- Load a representative optimal or frontier allocation into the existing station display. Clear the earlier undo history, restore the rebalancing phase, and move focus to the experiment heading so the changed stations can be inspected.
- Group coincident Pareto points by minimum moves and weighted service penalty. Heavy rings identify minimum-cost frontier points at the applied price. A semantic table gives the values and native load buttons; the connecting line does not imply fractional bikes are feasible.
- Compute the lower envelope of cost lines on relocation prices **0–20**, holding both service penalties fixed. Open intervals and endpoint ties are reported separately. Breakpoints display exact fractions for this twelve-bike model, rather than rounded thresholds.
- Keep all 61 allocation cost rows in native folded content and export an on-demand CSV containing scenario, allocation, minimum moves, separate gaps, applied prices, cost components, total and optimal flags.

There are no new packages, remote requests, subscription costs or stored visitor data. Computation is browser-local and the static initial render includes the complete default allocation table, chart and sensitivity results. Native details remain readable without JavaScript; editing/load/export controls are disabled before hydration. Print styles expose the reading content and remove editing actions.

## Interpreting the numbers

In the morning situation, no relocation leaves five rentals and two returns unmet. Prices `1/4/4` give a service penalty of 28 without relocation; the combined minimum is 5 using five moves and no service gaps. At `12/4/4`, leaving the bikes in place is optimal with total cost 28. These are different reasons for zero relocation: omitting service penalties versus including them and finding relocation too expensive.

With both penalties at 4, open relocation-price intervals are `(0,4)`, `(4,8)`, `(8,20)`, represented by five, two and zero moves. Endpoint ties are independently evaluated, including price zero, where additional relocation counts may share the same minimum.

The model retains known sequential demand, direct transfers and no distance, equipment or travel-time restrictions. It is a deterministic finite demonstration, not a reconstruction of the original network's solution or a forecast of real demand.

## Editorial changes

Three bilingual additions sit inside the existing source discussions:

1. Greenway: a Pareto candidate still needs an explanation of whose experience is measured and how generated inputs affect the comparison.
2. Citi Bike: zero relocation can result from an omitted objective term or a legitimate cost trade-off; examine gaps and cost components too.
3. Cherry Street: a present-day proposed review follows one visitor journey, then asks who keeps listings, maps and social information consistent.

These are explicitly present-day review questions, not new claims about historical decisions or outcomes. The reading estimate changes from nine to twelve minutes. Chinese uses “借车缺口”“还车缺口”“调车成本”“价格分界”, with separate native sentence structure from English.

## Verification record

A fresh final production build (82 generated targets), 95 applicable static/Node checks and 86 browser-free logic checks pass. TypeScript, ESLint and formatting pass. One existing owner-only brand packaging assertion remains excluded because its two private binary inputs are unavailable in this checkout; their tracked blob identities are preserved, and public asset boundaries are checked separately. The original assertion is unchanged. The independent logic oracle calculates stock shortages and available docks without calling the production evaluator. It covers all 61 allocations in every scenario over 288 cost combinations, along with zero prices, tied optima, capacity shortages, backtracking charges and input bounds. Separate frontier and sensitivity checks cover coincident points, dominance, complete interval coverage, values on both sides of breakpoints and endpoint ties. CSV checks cover every allocation and applied cost component.

Public account activation remains dependent on a publicly configured service and hosting/mail setup. This batch does not change its configuration or provision infrastructure.

Actual supported Chrome QA verified Chinese invalid-input retention, cost presets, all 61 table rows, a downloaded 61-row/14-column CSV, load-back and heading focus. English checks covered pending/application states, all three scenarios and load-back. Six responsive samples used the site’s native 125% reading setting: Chinese light/English dark at 390 CSS pixels, Chinese dark/English light at 768, and English dark/Chinese light at 2048. All had document scroll width equal to viewport client width; wide charts/tables scroll locally. This is not a full theme/device/OS or browser-zoom matrix. New Playwright UI regressions are authored; the full automated browser suite and actual print rendering were not run. The final export rechecks a late bilingual Pareto wording correction.

`images/layout48-objective.jpg` records the actual 1348 × 926 Chrome viewport in Chinese light mode at the native 100% reading setting. It is an internal QA artifact, not a public runtime asset.

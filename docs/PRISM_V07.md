# PRISM 0.7 — Worlds & preferences

## Changes

- A complete preferences page groups themes, light/material, type, layout/motion and language/data. Navigation, a quick settings button, the introduction and ⌘/Ctrl+, provide entry points. Existing appearance settings and backup identity remain compatible. A reset restores appearance defaults while retaining the preferred job.
- Ten complete presets: the six existing designs plus Star Mane (Hrothgar), Namazu Lantern Waters, Golden Croak and Lumen Platinum. New worlds include original full-color generated WebP scenes and lightweight gallery thumbnails. Themes change panel geometry, header treatment, typography and wide-screen composition; Namazu uses an expanded scenario grid at ≥1400px. Backdrops can be mixed independently, with 0–70% intensity.
- A wider workspace gives the equipment pane more room, using two or three cards across on suitable displays; mobile uses one card. Focused width, list view and compact density remain available. Scenario controls stay readable in the narrow side column. Long item names wrap; tabular numbers remain aligned.
- Short view transitions, a layered introduction, one-time surface reveals, hover elevation and pointer-positioned surface light. No scroll interception or continuous JavaScript animation loop. Full/subtle/reduced modes, ambient and pointer-light switches; OS reduced-motion/reduced-transparency preferences remain authoritative.
- Self-hosted Geist, Geist Mono, Lora and full Noto Sans SC coverage under SIL OFL 1.1. No remote font requests. Chinese static weight400 is divided into39 disjoint Unicode subsets; all30,890 upstream mappings remain. First two UI-priority chunks total250,980bytes; all Chinese subsets total5,077,208bytes. `font-display:swap`; bold Chinese may be synthesized. Licenses, source hash and per-file manifests are in `public/prism/fonts/`.
- Determination/Direct Hit experiments compare an equal36-point **effective** increase in the existing job-reference score and an ordinary100-potency direct attack. Next tiers are separate for DET, ordinary DH chance and guaranteed-DH bonus. This is a hypothetical increase after food, not a legal-meld recommendation. It recalculates DH chance and does not mutate the actual build.
- Baseline comparison now normalizes the baseline to the current food for the job-reference score, while preserving both original food choices in the attribute table. Scenario mismatch still disables comparison. The approximate action basket is a reference score, not encounter DPS.
- Asvel imports can restore uniquely identifiable native discrete relic allocations from synced values. A native293/293/72 Manderville allocation stored externally as287/287/72 at i635 imports legally, then caps back to287/287/72. Native valid values are untouched; ambiguous, forged, unsynced and non-Asvel project allocations remain strict.
- New controls, preset descriptions and stat-comparison content have Chinese and English text.

## DET / DH investigation

The formula constants and search objective are deliberately unchanged. Primary formula references:

- https://www.akhmorning.com/allagan-studies/stats/det/ — DET coefficient140 and integer tiers.
- https://www.akhmorning.com/allagan-studies/stats/dh/ — ordinary DH coefficient550; guaranteed-DH coefficient140 adds to DET before multiplication.

Two supplied MCH links both use Lv90/i635 sync and2.50GCD. The first contains no food; the second contains HQ food49240. The external protocol omits clan and party bonus, so reproduction uses importer defaults (clan0/party0). With the same HQ49240 food:

| Set | Job-reference score | Ordinary100-potency expectation |
| --- | ---: | ---: |
| A |335111.754467|3949.261270|
| B |334463.879430|3952.069760|

A is ~0.194% ahead in the reference basket; B is ~0.071% ahead in the ordinary attack. Guaranteed hits and Wildfire have different stat behavior from an ordinary hit. These data do not establish a reason to force DH or change correct formula coefficients. Both decoded build fixtures are in `tests/fixtures/prism-v07-comparison.json`; they are regression examples, not hardcoded recommendations or validated BiS.

## Fonts and imagery

The UI names the actual bundled open fonts. No OpenAI Sans or Anthropic custom font is redistributed: their public brand pages were not evidence of an open redistribution license. Official sources:

- https://github.com/vercel/geist-font
- https://github.com/google/fonts/tree/main/ofl/notosanssc
- https://github.com/google/fonts/tree/main/ofl/lora
- https://github.com/anthropics/skills/blob/main/skills/brand-guidelines/SKILL.md (Lora brand recommendation)
- https://openai.com/brand/ (custom OpenAI Sans description)

The three scene assets are generated original illustrations, inspired by the requested game worlds and golden frog concept, not official game screenshots. Their exact generation prompts are recorded in `docs/PRISM_V07_ART_PROMPTS.json`. WebP files are optimized derivatives; source PNGs are not part of the web payload. Total three full scenes:625,960bytes, with separate small thumbnails.

## Delivery

This release is delivered as a pull request. The owner handles squash/merge; no production deployment checks are part of this change.

## Validation

- New regressions: real external-link import and round trip; strict invalid and ambiguous allocation rejection; same-food comparison; independent historical score values; DET/DH marginal effects and exact next-tier boundaries across21 jobs at70/80/90/100 sync; settings migration and persistence.
- `node --test tests/prism*.test.mjs`: **95 tests passed, 0 failed**. Existing job, action, materia, transfer, worker and legal-solution regressions run with the new tests.
- Local browser checks: actual synced Asvel import, stat experiment, saved-plan restore, same-food and different-food baselines, complete gallery presets; settings tested across ten designs, five iframe widths (360/390/768/1440/1920 outer pixels), enlarged20px type, Chinese/dark and English/light. Fifty additional real-gear layout cases showed no horizontal overflow. Explicit reduced motion disabled animation. These are responsive iframe checks, not physical-device emulation.
- Browser QA found and fixed an inherited mobile icon-grid placement rule and an overflowing baseline table. Full-motion transitions and pointer/ambient controls are implemented with an immediate fallback.
- JavaScript syntax/module checks and PostCSS parsing passed. Full personal-site Next build was not run: changes target the buildless PRISM app and this checkout is a partial source snapshot.

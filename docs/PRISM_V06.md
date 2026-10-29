# PRISM 0.6 — action conditions, recommendation scoring and relic families

The previous recommendation objective divided the entire damage score by the
standard GCD. This gave fixed recasts, cooldown attacks and resource attacks the
same speed benefit as continuously repeated GCD attacks. The new objective uses
an inspectable reference action basket for each standard combat job. It separates
speed-scaled attacks, fixed cadence attacks and DoT speed scaling. Guaranteed
critical/direct outcomes contribute their actual stat factors. No gear IDs or
published BiS sets are present in these baskets.

`public/prism/job-models.js` contains all reference potencies, counts and unlock
thresholds. These counts are **modelling assumptions**, not measured damage
shares or an executable rotation. They do not model encounter downtime, MP
sustainability, resource generation, raid buffs, auto-attacks, pet-specific damage
scaling, or an exact historical synced rotation. Counts and relative potency
mixes need independent log/rotation calibration before the score can establish
real DPS or claim a BiS optimum. The strongest candidate now ranks first by the
same comparison objective, rather than prioritising its search seed label.

## Single-action calculations

- Generic action support accepts an explicit direct-attack potency field from
  the pinned bilingual action records. It does not use arbitrary first numbers
  or inherit the custom-potency input when the action is unsupported.
- Conditions distinguish base attacks, combo/positional potency and supported
  guarantees (Reassemble, Inner Release, Opo-opo Form). Required Kassatsu is
  included for Hyosho Ranryu and Goka Mekkyaku; maintained job modifiers are
  applied separately from potency.
- Trait thresholds are generated from the **same CN 7.57 snapshot**, using exact
  named direct-potency declarations. Earlier combo bonuses are not inferred by
  subtracting the current base-potency increase. Where an earlier value is not
  established, that specific calculation remains unavailable.
- Guaranteed direct hits add `floor(140 * (DHT - levelSub) / levelDiv) / 1000`
  to the determination multiplier before normal floor ordering, then use direct
  probability 1. Critical-only guarantees still use ordinary direct-hit RNG.
- Multi-hit expected damage and bounds sum independently calculated strikes;
  hit-type cards remain per strike. Wildfire uses selected landed weaponskills
  and cannot crit/direct hit. The calculation is direct damage to the primary
  target; DoT totals and secondary-target falloff are separate.
- Pet-specific, channelled, HP-based and unsupported Blue Mage calculations
  stay in the reference group. No synthetic 100-potency result is shown.
- Action ID and condition key survive native save/import. Text exports resolve
  the same action model rather than dropping multipliers and guarantee flags.

## Sources

- Action, ActionTransient, Trait and TraitTransient: extracted game records in
  [fae-industries/xiv-data](https://github.com/fae-industries/xiv-data/tree/76c520ea90f9a91122ee38e84a8ff1fe7e8c37d2/exd),
  commit `76c520ea90f9a91122ee38e84a8ff1fe7e8c37d2`.
- Formula cross-check: [Xivgear xivmath.ts](https://github.com/xiv-gear-planner/gear-planner/blob/main/packages/xivmath/src/xivmath.ts),
  functions `autoDhitBonusDmg`, `baseDamageFull`, `autoCritBuffDmg` and
  `autoDhitBuffDmg`. Only formula facts are used; no simulation code is copied.
- Mechanic cross-check: [official Machinist guide](https://na.finalfantasyxiv.com/jobguide/machinist/)
  (Reassemble, Hypercharge, fixed recasts); [official 6.2 notes](https://na.finalfantasyxiv.com/lodestone/topics/detail/6eee1ca8a733856669d901d95d2fa9db46a466e6)
  (guaranteed hit buff conversion). Current documentation is secondary to the
  pinned snapshot when numbers differ.

## Equipment and appearance

Six independent relic-series inclusion switches apply to both the solver and
manual selection: Zodiac, Anima, Eureka, Resistance, Manderville and Phantom.
All are included by default. An empty selection excludes relic weapons only.
Per-slot pinned equipment is retained according to the existing pin semantics.
Path-form Asvel links are accepted as well as query-form links.

Four original vector backdrops (aether crystals, celestial chart, Fat Cat and
Namazu) supplement the six existing visual styles. Backgrounds never cover
controls, use no external asset requests and animate only with transform.
Glass surfaces gain edge highlights and separate blur/saturation treatments;
cards gain short entrance/hover transitions. Reduced motion is honoured for
system settings and the explicit preference; reduced-transparency and missing
backdrop-filter support use solid surfaces. Background preferences are included
in appearance backup/restore. New labels have English equivalents.

## Validation

`node --test tests/prism*.test.mjs` exercises existing fixture parity, transfer,
HQ/NQ, sources, materia, sync and worker caching plus the new v0.6 tests. The
new tests include independent potency/condition fixtures for 21 standard combat
jobs, additive guaranteed-DH scaling, multi-hit expectations, all six relic
families, reduced speed overvaluation, legal complete recommendations for all
42 enabled jobs/classes, 70/80/90 synced-stat checks, and action-condition export.
These are numerical and legality checks; they do not prove optimal real DPS.

Final local result: **90 tests passed, zero failures**. Browser QA covered the
Machinist default 2.50 GCD result, 900-potency Full Metal Field with guaranteed
critical direct hit, 320-potency Heated Slug Shot combo under Reassemble, English
action conditions, all six styles in both themes at a 390px iframe width
(375px document viewport after scrollbar) with 20px text and no horizontal
overflow, plus explicit reduced motion (background animation is `none`).

## 0.6.1 trait reconciliation

Automated review identified Scholar Ruin II using the last parsed level-72
threshold (200) at level 100 instead of the pinned action potency (220).
The trait generator now recognises inline potency upgrades on subsequent
lines, including the level-82 Ruin II upgrade. Maximum-level base potency
uses the pinned action field, independently of timeline completeness.
A new regression reconciles all 503 computable direct-attack base values
against their pinned records and checks Ruin II at 72/80/82/90/100.
The 0.6.1 module URLs invalidate cached 0.6.0 code.

# Stint Studio

Routes: `/formula-1/stint-studio` and `/zh/formula-1/stint-studio`.

An original deterministic two-car stint experiment, extending the existing pit wall's scenario analysis with explicit lap timing, an editable stop lap and shared-clock replay. The profiles and presets are authored assumptions, rather than fitted tyre data, race forecasts or sporting-rule validation.

## Timing model

Both cars begin on the same M profile at the selected tyre age. A begins at timestamp zero; B's starting timing-line timestamp is offset by the initial gap. Each plan chooses staying out or one stop after laps 1 through L−1, with S/M/H as its replacement profile.

Running lap time is:

```
90 + compound offset + age × degradation × wear / 100
   − 0.03 × (lap − 1) + following loss + out-lap loss
```

S/M/H offsets are −0.8/0/0.55 seconds and linear age penalties are 0.22/0.12/0.07 seconds per age lap. The first post-stop lap has age zero and the configurable out-lap loss; later laps increment age once each. Initial tyres have no out-lap surcharge.

Both cars read the same previous completed-lap timing difference before either is advanced. The car behind receives the following penalty if that difference is positive and inside the configured window, including its boundary. Ties charge neither car. This is a timing-based pair approximation, without corner-by-corner defending or a full field.

A stop adds pit loss after the chosen lap's running time, then resets tyre age and compound for the next lap. A reduced-loss interval applies to the stop lap inclusively and changes pit loss only. Zero retained loss still performs the tyre change and preserves next lap's out-lap term. It does not model safety-car speeds or field bunching.

Times use one shared clock. Final A−B is negative when A finishes first, with ties retained within numerical tolerance. Stop scanning keeps B's plan, A's new compound and shared assumptions fixed, reruns both cars, and minimises **A−B**, not A's absolute finishing time. Following penalties mean B's result may change as well. All minimum-gap ties remain marked.

## Replay

The two offset oval lanes are schematic. Each running lap is uniformly interpolated; pit loss appears as a hold at the timing line. B's short approach before its initial timestamp is extrapolated using the first lap's running rate. At a zero-duration stop, replay proceeds directly into the next lap. Finished cars hold at the line.

The replay uses a common time cursor and has explicit play/pause, speed selection, manual scrubbing and event shortcuts. Changes to plans or shared assumptions pause/reset replay. Hidden pages pause, reduced motion disables animation, and manual/event inspection remains available. The separate selected-lap table compares timestamps after each car completes the same numbered lap; its caption distinguishes this from shared-clock positions.

The model is local, finite and deterministic. It uses 5–40 laps and bounded nonnegative penalties; all running times stay positive under the accepted inputs. No external feeds or browser/account persistence are added.

## Existing tools and records

The Pit Wall entrance carries its **applied** horizon and pit loss. Unsubmitted numeric drafts remain unapplied. The receiving tool chooses its own default plans with valid stop laps clamped to the horizon; the previous future-response profiles are not reinterpreted as measured tyre parameters.

Both languages preserve current assumptions through versioned JSON and `#stint=` links. CSV retains each lap's compound, age, running time, following/out-lap/pit components, cumulative times and A−B. A pinned reference is a deep copy with restore; exported notes include both complete calculations. A reference stays on the current page. Invalid imports/links retain valid plans and blocked clipboard/download operations expose copyable content. Tokens invalidate stale asynchronous imports and clipboard results.

Six bilingual chapters contain four presets, three explanatory perspectives, three strategy studies, links back to the pit wall/Hungary study/observed telemetry, and formulas/replay assumptions. The complete default timing, both tables, controls and reading material are server-rendered; interaction enables after hydration. Register the feature in F1's visual entry/chapter, guides, community, directory, quick/mega navigation and sitemap.

Further reading: [Formula 1 glossary — Undercut](https://www.formula1.com/en/latest/article/f1-glossary-u-z.5JSlDsnyvYmbK0TCjTs7KB). The glossary supplies terminology, while every numerical profile and calculation here belongs to the authored experiment.

## Verification

- An independent no-following closed form sums tyre ages arithmetically across horizons, ages, wear multipliers, compounds and stop laps. It agrees with the lap recurrence.
- Model checks cover stop/out-lap boundaries, no-stop behaviour, inclusive/zero-loss windows, shared-snapshot following penalties, equal-start swap symmetry, replay intervals, cumulative conservation, scan ties, bridge limits and complete exchange formats.
- Chromium checks exercise plans, no-stop selectors, valid horizon clamping, zero-loss stops, scan adoption, manual/animated/reduced-motion replay, hidden-page pause, lap/event inspection, reference restore, real JSON/CSV/notes files, invalid imports, failures, language links and the Pit Wall's applied-versus-draft transfer.
- Static checks verify both editions, sources, chapter/discovery routes and the native default bridge. Desktop light, 390px dark and 320px light are checked with 125% text, plus no-script reading.

The local two-worker Windows build helper, offline-export transport, browser executable settings, screenshots and built output are QA-only and excluded from the repository change.

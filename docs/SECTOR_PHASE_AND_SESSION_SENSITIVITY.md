# Sector-time observations and session sensitivity — 25 October 2026

Deepens the existing Formula 1 telemetry and FF14 fishing-session pages. There is no new page, dependency, account service, storage schema or visitor API. Existing dataset and collection dates are retained; this is a new way to inspect their data, not a claim of a refreshed race result or catch record.

## Formula 1: compare a sector by its own elapsed fraction

The new native disclosure offers S1/S2/S3, five progress presets, a fine control, a clickable speed trace and both laps' observed speed, throttle, brake state and gear. For each lap the requested time is `sector start + sector duration × fraction`. These are time-normalised views, not matching positions around the circuit.

A readout uses a valid original observation inside the chosen sector and within one second of the requested time. It reports the actual sample timestamp and signed offset; absent matches remain blank. Exact nearest-point ties choose the later observation, consistently with the existing whole-lap sampler. Invalid signals are excluded. Traces break at non-adjacent valid observations and gaps over two seconds.

Brake markers require adjacent valid raw observations changing from 0 to 100 within two seconds. They label the observed on-sample, not an inferred physical braking point. A marker selects that sample's sector-time fraction; either lap's observation can then be inspected in the paused whole-lap replay with focus restored to its heading. CSV export retains lap identity, original start timestamp, sector/fraction, requested/observed times, offset and unchanged signal values. Computed times are rounded to nine decimal places for an auditable export without floating-point tails.

## FF14: arrival and preparation under one deadline

The scheduling function accepts an optional ready time. Omission preserves existing behaviour. Readiness must be a whole-minute timestamp inside the original session, including its deadline. Preparation cannot start before readiness; the session end is never shifted by the delay.

The new disclosure compares delays of 0/5/10/20/30 minutes with preparation budgets of 0/5/10/20/30 minutes plus the currently applied value if different. There are at most 30 deterministic schedules, memoised against the applied plan rather than the live clock. Existing candidate windows are reused; weather is not fetched again. Each cell maximises distinct targets, then prefers an earlier finish and the existing stable tie order. Required targets, complete preparation/attempt spans, one visit per fish and the original fixed deadline still apply.

Numbers and tint show the count of targets that fit, not catches or catch probability. A dash distinguishes a required-target failure from a feasible empty schedule. Inspecting a cell lists exact times to seconds and which targets leave or enter the plan; the original applied session is preserved. The CSV contains all cells, input target IDs, attempts, preparation/delay, required target, readiness, deadline, feasibility and scheduled counts. Intuition, bait chains and heterogeneous real travel are outside this environmental-window model and remain in the linked guides.

## Existing-content improvements

- The telemetry introduction, bilingual metadata and directory/search descriptions explain the new sector-time reading path.
- Fishing share links are made available for manual copying before awaiting Clipboard; existing request guards still prevent stale results.
- The owner progress block says “Last recorded fishing progress” / “最近一次捕鱼记录”, retaining 16 October and its four recorded targets without implying a new update.
- Both additions default to native closed disclosures. Existing controls, raw exports, calendar links and reading/discussion paths remain in place.

## Verification scope

The PR records final build/check results and manual observations. Model tests cover distinct per-lap requests, nearest-point tie handling, sector boundaries, missing/invalid signals, observed brake transitions, CSV identity, default scheduler equivalence, late readiness, fixed deadlines, monotone counts, required-target failure, custom preparation rows, complete exports and input preservation. Existing exhaustive scheduling and telemetry interval checks also run.

Browser checks use managed preview and responsive iframe harnesses. Full automated UI, real-device, print and disabled-script runtime verification are not claimed. Static exports retain the initial observation cards and full comparison matrix. Source-tree verification, authorized squash merge and production revision checking remain separate steps; branch cleanup stays manual for the owner.

## Completed verification

- Clean production build: 100 non-empty public pages; 111 static/export checks and 15 targeted model checks passed. ESLint, TypeScript, text formatting (609 files) and whitespace checks passed. No GitHub CI workflow is configured.
- Managed desktop preview: both pages stayed within 1348 px. Sector selection, presets, observed brake markers, source-sample replay seek and heading focus were exercised. Selecting a sensitivity cell preserved the original applied plan.
- Responsive iframe harness: English at 390 px in light mode, Chinese at 390 px with root text at 125% in dark mode, for both panels. The document measured 375 px client/scroll width in each harness; the table scrolls inside its own keyboard-focusable region. The phase range responded to End with 100%. These are browser harness checks, not physical-device tests.
- Actual browser downloads: sector CSV contained two S1/50% rows, requested times 14.2205/14.1535, original observations 14.261/14.237 and exact rounded offsets 0.0405/0.0835. Sensitivity CSV contained 25 rows with all six input target IDs and one unchanged deadline; every finish stayed inside it.
- The retained example session is 21 October, not a new personal catch record. At +30 minutes arrival and 30 minutes preparation it schedules two targets, finishing at 03:56:40 before the original 04:00 deadline.

Desktop proof: `docs/images/sector-phase63.jpg` and `docs/images/session-sensitivity63.jpg`. Full automated browser, physical-device, print and disabled-script runtime coverage remains outside this verification.

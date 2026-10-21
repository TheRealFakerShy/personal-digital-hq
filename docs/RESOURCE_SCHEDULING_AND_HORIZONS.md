# Finite crews and decision horizons — 21 October 2026

## Starting point

PR #41 was squash-merged at `d0c5ed922d1671e71ffd8e4e120977804048ebc6`. Its tree is `cdcdc4282534dc017dfd724537bc96c9298c7d49`. The production build-info endpoint returned revision `d0c5ed922d16` in this batch; that checks the deployed revision, not a complete UI/network audit. The previous PR had no inline review comments.

This batch deepens the existing experiments instead of adding a separate disconnected dashboard. No app dependency, paid API or public backend is added. The optional community service remains unconfigured; its previously passed API exercise is not a claim of public account availability.

## Work: finite-crew scheduling

The delivery chapter now continues from precedence-only CPM into a separate resource experiment at `/work/service-planning#crew-lab-title` and its Chinese counterpart. It takes the seven **applied** durations from the existing editor. It does not change the submitted Bon Appétit schedule or introduce new claims about the original project.

Each fictional activity uses one interchangeable crew for a fixed, uninterrupted integer duration. The visitor chooses one, two or three crews, and moves activities up/down in a precedence-valid priority list. The list controls the order of reserving the earliest feasible intervals. It is not a chronological start list: a later-listed independent activity may fit into an earlier gap. All jobs are mandatory, with finish-to-start, zero-lag dependencies and no calendars, skill restrictions or handoff costs.

The allocator scans integer time slots, starting at the latest predecessor finish, and picks the earliest continuous interval whose occupancy stays below capacity. Intervals are half-open `[start, finish)`, so one job may start when another ends. A serial schedule always fits within the sum of the seven durations, bounding the search to at most 140 days.

Eight topological priority orders exist for this fixed graph. The reference solver evaluates all eight with serial schedule generation and retains the first shortest-finish order in deterministic task order. For this fixed-duration, single renewable resource model, serial generation over all eligible lists covers an optimal active schedule. It is not a scalable industrial scheduling optimiser. An independent test searches event states and all feasible subsets of activities to start, including deliberate idling until a running activity finishes; 54 varied duration/capacity combinations are compared with the enumerator.

Method context: Kolisch, *Shifts, Types, and Generation Schemes for Project Schedules* (2015), https://portal.fis.tum.de/en/publications/shifts-types-and-generation-schemes-for-project-schedules/ . This implementation and all numerical examples are independently authored for the website.

### Worked example

| Setting | Precedence-only bound | Original priority | Shortest priority schedule |
| --- | --- | --- | --- |
| Original durations, one crew | 12 days | 19 days | 19 days |
| Original durations, two crews | 12 days | 12 days | 12 days |
| Instructions require nine days, two crews | 14 days | 17 days | 15 days |

In the nine-day example, scheduling instructions earlier can recover two days without changing a duration or adding a crew. The remaining gap above 14 days comes from the resource constraint. The result applies to the stated demonstration assumptions.

The UI includes a priority editor with disabled impossible moves, occupancy/waiting bars, per-day crew utilisation, complete numeric rows, an explanation of the enumeration and ties, an example preset and CSV export. “Capacity wait” is `actual start − predecessor-ready time`, not CPM total float; waiting values across overlapping activities should not be added to infer project delay. Multiple priority orders can produce the same schedule, so tie counts are labelled as **orders**, not distinct timetables.

Sharing uses a strict version-1 `#crew=` fragment containing all durations, crew count and order. Unknown/duplicate/partial keys, invalid orders and out-of-range/non-integer values are rejected. Invalid links retain the current settings. The parent restores all fields, replaces unapplied duration inputs and focuses the resource heading after the restored component mounts. A revision counter also permits reapplying the same fragment after local changes. Pending restoration frames are cancelled before unrelated fragments are handled. Copy feedback is bound to the exact applied signature, so stale fallback links are hidden when durations change elsewhere.

### Journal integration

A third `delivery-crew` record kind stores the full resource settings and optional reason. It shares the existing 60-entry total and selected encrypted workspace scope; no new storage key or automatic sync is introduced. Old `delivery` records still mean **seven durations only**, now labelled “交付工期 / Delivery durations”. The old recorder explicitly points to the separate resource recorder for crew/order settings. Old F1/duration records and old encrypted files remain supported.

This is an additive model kind under the existing version-1 envelope. Older web versions do not understand the new kind and will reject a file or pause an unreadable journal rather than silently reinterpret it. Refresh the destination before importing. The existing numerical rules of the earlier record kinds have not changed. Future changes to a kind's numerical assumptions still need versioning/migration.

## F1: horizon scan

`/formula-1/pit-wall#pit-horizon-title` now scans every integer horizon from 5 to 40 laps, holding the applied pit loss and selected futures fixed. Each point runs the existing pit-wall model; the previously authored tyre assumptions are unchanged. Highlighted, numbered plan markers retain every minimax-regret tie, and contiguous intervals are summarised below. Numbers, text and the full table accompany colour.

Clicking a cell changes remaining laps only, retaining the visitor's selected plan and conditions. The table gives all three maximum-regret values at all 36 horizons, using the existing unrounded comparison tolerance; displayed values are rounded to two decimals. CSV exports all 108 plan/horizon rows with pit loss, selected conditions and the demonstration-model provenance in its header.

The added writing explains how narrowing the selected conditions narrows the comparison, why a single-condition best plan can have zero regret, and why these ranges are not probabilities or a claim of risk-free outcomes. The same conditions may favour different plans at different horizons; no new real-race prediction is made.

## Life, language and continuity

The subscription section now offers one-click copying of the current language's RSS URL, visible status feedback and a selectable fallback field if clipboard access fails. Native links remain available without JavaScript. Clipboard requests are invalidated when the component unmounts. The two feed editions, their IDs, dates and content are unchanged.

The reader instructions no longer describe an internal JSON field; they explain adding a feed and choosing a supported format. New Work/F1 copy is authored in both languages with full control labels, table headings and accessible names. The Work fieldbook's service reflection now connects to waiting for people after dependencies are complete, without inventing an incident or result from the original project.

Directory descriptions, quick navigation and the Kopi Theatre continuation discover the new capabilities. No new top-level article path needs registration: existing service-planning and pit-wall discussion/reading identities cover these sections. New heading IDs are stable manual reading-marker targets. The old browser journal test now explicitly targets the duration recorder, avoiding ambiguity when both recorders are present.

## Validation boundary

Run format, ESLint, TypeScript, production static export, applicable static tests and browser-free logic checks. Tests cover crew capacity/precedence/whole-duration constraints, known baselines, independent optimisation, strict fragments, all duration limits, old/new journal records, actual encrypted transfer, pointwise F1 equivalence and retained ties. Static tests check complete SSR values and native controls in both languages, discovery links and feed copying alongside no-script subscriptions.

Browser scenarios cover resource-save/restore, reapplying an unchanged hash after edits, and the earlier duration journal flow. They are included but not run: no supported browser-control capability is available. No preview server or browser was installed for this batch. Responsive CSS, focus and reduced-motion-compatible static graphics are implemented; visual/device QA is still outstanding. This batch does not rerun the unchanged comment service API test, SMTP or external reachability tests.

Original CVs/submissions and binary assets are unchanged. Owner-only brand-kit files retain their Git identities and remain outside public downloads. Existing source-to-tool reading paths and the broader exhibit programme continue alongside this work.


Completed checks: formatting, ESLint (no warnings), TypeScript, 82 static prerender targets, 75 applicable Node/static tests and 55 browser-free logic tests. The inherited private-brand archive assertion remains excluded because two owner-only binaries are unavailable locally; their original Git identities are retained. All 21 public binary assets have unchanged Git hashes, and private brand downloads remain absent. The pre-existing local Turbopack persistence directory failed to reopen; it was retained outside the checkout and a fresh generated cache produced the successful build. No production configuration was changed for that environment issue.

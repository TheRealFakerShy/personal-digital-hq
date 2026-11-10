# Apex race recordings, Race Vault and challenges

Routes: `/formula-1/race-vault` and `/zh/formula-1/race-vault`. Both are registered in F1, reading guides, discussion, content discovery, quick/mega navigation and sitemap. Six bilingual chapters focus on replay, driving questions, three track drills, asynchronous challenges, related racing tools and file/library use.

## Recording

`lib/apex-replay.ts` adds an observational recorder around the existing immutable 60Hz physics step. It never changes driving state. It keeps four snapshots per simulation second plus the final state, bounded to 2,600 frames. Each frame contains time and six compact car rows: distance, speed, energy, incidents, recovery and an input/state bitmask. Drivers, circuit and results come from the race itself.

Driving meters integrate each physics step into exclusive throttle/brake/boost/coast/recovery durations until that car's interpolated finish crossing. Braking has priority, recovery takes its own category, and peak speed is observed over recorded states. These meters are computed during recording rather than inferred from sparse CSV samples. CSV pedal fields describe the sampled frame; very short transitions between samples are not reconstructed.

Room recordings remain inside the existing sticky-session runtime. Ordinary lobby and race polls retain their small payload. Only an authenticated `replay` command after finishing returns the archive; rematch releases the previous in-memory tape. Exported tapes contain public race names and car IDs, without room codes, conversation IDs or reconnect credentials. There is no new KV, backend service, model, account or dependency.

Practice records the same physics steps and offers save/export after finishing. A restored solo run begins recording from its restored state; Race Vault identifies it as a resumed segment. Earlier lap times remain available in the restored race, while unavailable earlier telemetry is not invented.

## Playback and analysis

Race Vault provides a six-car SVG replay with a common cursor, driver selection, explicit play/pause, 0.25–4× speeds, manual keyboard scrubbing and event navigation. Hidden pages pause. Reduced motion keeps manual/event navigation and disables automatic playback. Known finish timestamps park cars at the line. Between recorded frames, states are interpolated.

Users select any observed driver/lap and reference driver/lap. Speed and relative elapsed-time curves align 51 points by circuit distance using monotonic recorded positions. Lap boundaries and event completion times come from the race's crossing records; run-wide events use their captured frame time. First laps include the starting grid. Sampled curve times can differ from exact lap sums by a sampling interval; the lap metrics themselves use the original race results. Partial recordings show only profiles covered by their frames.

Summaries include finish, fastest lap, population standard deviation of completed lap times, peak speed and driving-state durations. JSON preserves the complete tape; formula-safe CSV includes every sampled car. The browser library keeps up to three recordings under a 1.8MB serialized budget; older items are removed when necessary to remain within it. Storage failures preserve the open tape and leave file export available.

Versioned imports reject unsupported versions, invalid setup/race objects, nonfinite/out-of-bounds values, excessive frames, nonmonotonic time/distance/incident data and files above 2MB. Async import tokens prevent a late file read from replacing a subsequently selected recording. Clipboard/download errors expose copyable data. No imported text executes.

## Friend challenges and grid-aware records

A compact `#challenge=` link carries the circuit, laps, difficulty, starting grid, rounded millisecond target and public driver alias. Opening it expands practice and retains the visitor's own name. Changing the race conditions clears the challenge; name edits preserve it. The solo grid swaps the player's starting distance with the chosen grid slot, keeping six unique positions. Since the arcade has pass-through cars, another driver's inputs cannot change the challenged car's physics.

`ApexSetup.grid` and `ApexBest.grid` are additive optional fields. Existing v1 saves remain readable and default to grid zero. Personal-best/ghost keys include grid position, so pole and rear-grid records are not mixed. Practice startup resets a stored setup's grid unless a challenge or explicit resumed race supplies it. Resuming clears the visible challenge target, avoiding an unrelated saved race being compared against it. Timing display now carries rounded centiseconds correctly into the next minute.

## Demo and verification

`data/apex-demo.json` is an authored six-car demo recording generated through the same physics and recorder. Regenerate it with `node scripts/generate-apex-demo.mjs`. It is labelled Demo race in both editions and is available in the server-rendered page; playing remains an explicit action.

Model checks cover observational equivalence, timing conservation, control priority, frame interpolation, exact finish/lap events, distance-aligned profiles, independent summary calculations, challenge/grid identity, file validation, CSV, vault format and authenticated room delivery. Browser checks cover native playback, import/export, blocked operations, challenge entry and the room/practice-to-vault bridges using the production handlers through the established local test transport. No local test is described as a live-provider deployment verification.

The production smoke script was attempted in this managed Windows session, but DNS resolution of `www.ronaldoli.com` failed; live-provider validation remains outstanding. No production deployment, plan purchase or new remote resource was made by this change.

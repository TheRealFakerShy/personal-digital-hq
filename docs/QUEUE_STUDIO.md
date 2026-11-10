# Queue Studio

Bilingual service-capacity experiment at `/work/queue-studio` and `/zh/work/queue-studio`. A shared finite batch runs through two first-come-first-served configurations; replay, per-job exports and an exhaustive one-to-eight-server scan expose where waiting changes. No new dependency, runtime service or remote dataset is used.

## Shared inputs and scheduling

`QueueSetup` bounds arrivals to 3–24/minute across a 10/20/30-minute window, baseline service to 15–120 seconds, variation/concentration to 0–100, capacities to 1–8, seed to 1–99999 and P95 target to 0–300 seconds. A batch has exactly rate × minutes jobs, at most 720. Seeded bounded jitter changes interarrival timing and individual service requirements. A monotonic sinusoidal warp concentrates arrivals around the middle of the window. These are authored finite scenarios, without a claim to fitted real-world arrival distributions.

Both selected configurations and every capacity row reuse the exact same arrival and service arrays. Changing capacity or target cannot regenerate the jobs. Changing the seed, rate, service baseline, variation, concentration or horizon produces a new controlled scenario. Server choices break equal availability by index. Jobs retain arrival order, take one server without interruption, and remain until completion. Work continues after the arrival window until the whole batch clears.

Start times within 1e-9 seconds of arrival are snapped to arrival to avoid floating-point remnants creating a false queue or failing a zero-second target. In particular, the steady case (one job per ten seconds, thirty-second service, three servers) has exactly zero waiting and peak queue zero.

## Metrics and replay

Mean and nearest-rank P95 waiting include all jobs, including service starts beyond the arrival window. Peak queue comes from grouped arrival/start events; equal-time starts and arrivals are processed as a single net change. Queue-area integration equals the sum of individual waiting times. Window completions and utilization use only the arrival window; utilization integrates each occupied interval clipped to that window. Final completion includes the drain period.

The replay clock queries waiting/serving/completed visits at the same time for A and B. It does not recompute or alter scheduling. Manual scrubbing, start/closing/clearance jumps and 10/30/60/120× playback share this clock. Hidden pages pause, reduced motion keeps the complete manual view, and source changes stop playback while retaining a clamped cursor. The diagram caps waiting dots at 24 while retaining the exact count and overflow label. The scan always computes all eight candidates; its recommendation is the first capacity meeting the target for this batch.

## Keeping and sharing

Versioned settings JSON and a bounded `#queue=` fragment reproduce the experiment, strip unknown fields and reject invalid parameters. Import reads are bounded to 4KB and guarded so a late file cannot replace subsequently edited or selected settings. `ljl-queue-studio-v1` keeps one explicitly saved browser-local scenario. Shared settings take priority over that save, and valid fragment changes load a new experiment. Clipboard/download/storage failures provide concrete copy/export alternatives.

CSV retains every job's arrival, service requirement, A/B server, start, completion and wait. Values use four decimal places and the existing formula-safe CSV encoder. JSON contains all inputs and the seed for regenerating both schedules and the scan.

## Content and existing pages

Six localized chapters cover live comparison, four example scenarios, interpreting wait/completion/utilization, three controlled studies, reproducible work and related methods. Register the tool in Work, navigation/search, discussion, reading guides and sitemap. The Service Flow Lab links to the capacity comparison; Queue Studio links back for multi-stage preparation/receiving/rework. The UpClose card in Service Flow now describes the sequence and waiting question directly; the page's original fictional-model authorship remains in its method section.

## Verification

Model checks use hand-computed single/multi-server examples, tie cases, conservation at event snapshots, no overlapping service, queue-area identity, all eight shared worksets, exact steady zero-wait results, nearest-rank P95, completion beyond closing, the maximum 720-job case, bounded settings and actual CSV values. Browser checks exercise input changes, same-capacity identity, target scans, manual/animated/hidden/reduced-motion replay, real downloads, imports and stale reads, saving/shared links, blocked operations, responsive themes and no-script results.

Validation uses the existing local checkout and an explicit delivery manifest; browser QA serves the real static export through the established local transport. This is not a fresh-main full-repository suite or a production deployment.

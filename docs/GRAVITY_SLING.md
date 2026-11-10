# Gravity Sling

Original bilingual single-device gravity game at `/gaming/gravity-sling` and `/zh/gaming/gravity-sling`. Discovery includes the Gaming pillar, original game room, navigation, directory, reading chapters, discussion identity and sitemap. No external runtime, asset service or new dependency is required.

## Flight model

`lib/gravity-sling.ts` is the single simulation used by the preview, launch, review, records and export. Three authored maps contain fixed planets and three ordered beacons. Their guided routes are genuine integrations, with beacons placed along those routes and checked for clearance. Coordinates and velocities use game units. Probe radius is five; beacon entry radius is 25; the field's usable centre bounds are x=5..955, y=5..595.

For each planet, acceleration is `mu * displacement / (distance² + 12²)^(3/2)`. The matching potential is `-mu / sqrt(distance² + 12²)`. Velocity Verlet advances a fixed 1/120-second step for at most 14 seconds. Segment-circle intersections detect entry into beacons and planets between samples. Field exits interpolate the first boundary crossing. Event ordering stops a flight at the first collision, escape or completed delivery. All three beacons must be visited in order. Score is rounded `max(0, 10000 - 160*time - 5*power)` only on successful delivery.

Flights are calculated when settings change, independently of animation cadence. Playback interpolates the stored steps, so pausing or variable frame rates cannot change the outcome. The renderer caps animation time deltas; hidden pages pause. Reduced motion keeps manual result calculation and review. Nothing auto-launches. Route comparisons switch preview on; turning it off removes the reference. Predicted and unassisted records are separate local categories, without competitive verification claims.

The shared hash is bounded and versioned. It carries only mission, integer angle, integer power and preview preference. Opening a new valid hash also cancels an active flight and returns to the launch pad. Export records contain settings, outcome, time, score, exact crossing events and every fourth trajectory sample, with both endpoints retained. They are analysis files, rather than imported state or executable content.

## Records and interaction

The `ljl-gravity-sling-v1` browser key holds at most six personal bests: three missions by two preview settings. Reads are bounded to 5KB, validate each setup and reproduce its successful result before accepting a score. Equal or worse results retain the old record; failed flights never set a record. Storage failures leave the current flight available for export. Clipboard and download failures provide copyable output.

The SVG aim control uses the inverse screen transform to support scaled fields. Native angle/power ranges provide a keyboard and touch alternative. Pointer capture ends on release or cancellation. Changing settings returns to launch; pause/resume retains cursor position; completed flights support scrubbing and exact beacon jumps. A pinned reference stays in-page and is cleared when changing missions or disabling preview.

## Content and validation

Six bilingual chapters cover the launch pad, three missions, direction/clearance/scoring, three variable-isolation studies, keeping/sharing flights and related original work. The one model note uses game units and fixed planets, without claiming real-world mission prediction. Static SVG fields and full reading remain in the export without JavaScript.

Model checks exercise successful missions, clearance, zero-force integration, force symmetry, potential consistency, swept collisions, determinism, numerical energy drift, bounds, interpolation, exact events, score arithmetic, share validation, replay-validated records and exports. Native Chrome browser checks exercise playback and pause, hidden/reduced-motion states, aiming, keyboard controls, mode separation, review, persistence, genuine file download, blocked operations, shared settings and changed fragments, responsive themes and no-script reading. Browser checks use the real static export through the established local file transport. Production provider routing is not involved in this browser-local game.

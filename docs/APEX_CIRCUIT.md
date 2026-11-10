# Apex Circuit

Routes: `/formula-1/apex-circuit` and `/zh/formula-1/apex-circuit`.

An original static-export browser racing arcade. Three authored, closed spline circuits are drawn as SVG, including open-wheel car vectors, kerbs and trackside scenery. They do not represent licensed F1 circuits. Six cars share automatic steering; people control throttle, braking and finite energy boost. Cars pass without contact.

## Engine and controls

`lib/apex-circuit.ts` contains a pure, fixed-step 60Hz engine, sampled Catmull–Rom track geometry, distance interpolation, curvature-based speed guides, bounded acceleration/braking/boost, regeneration, overspeed recovery holds, crossing-time lap records and finish ordering. Inputs are separate for every human car. No race movement occurs during the three-second lights sequence. The render loop paints around 30Hz and bounds catch-up to 0.1 seconds per frame; delayed frames slow the simulation rather than fast-forwarding a hidden tab. Visibility changes pause explicitly. Blur/cancellation clears pedal inputs.

Four AI levels use the same driving rules. They read future speed guides using a braking-distance calculation and target increasing fractions of the guide. Run-wide incidents freeze progress briefly and reduce speed, making braking meaningfully faster than holding throttle everywhere. Race timeout is 600 simulation seconds; unfinished cars retain unclassified finish times and rank by distance. It is a casual physics model rather than vehicle dynamics, tyre strategy or race-rule simulation.

Single player uses Up/Down/Space; shared keyboard adds W/S/Shift. Touch pedals use pointer capture, release, cancellation and blur handlers. Racing keys are scoped to the focusable control group and do not hijack form fields or normal page navigation. A player can pause with P or the button. Buttons remain real keyboard controls. JavaScript is required to drive; SVG, a pre-hydration JavaScript instruction and six bilingual instructional chapters remain server-rendered.

## Local records

`ljl-apex-circuit-v1` in localStorage holds settings, up to twelve circuit/laps/difficulty personal bests with sampled distance traces, and one solo checkpoint. Saves are versioned and validated, including finite times/positions, six-car bounds and monotonic bounded ghost samples. Checkpoints write roughly every three seconds and on pause, rather than every frame. Restoration is explicit and starts paused. Resumed traces start at restoration; they do not reconstruct missing earlier samples. Completed solo races may set a local best. Record/trace JSON can be exported. Clearing affects this game's key only; unavailable or corrupt storage preserves playable sessions. This data is neither account-synchronised nor a public leaderboard.

## Manual peer experiment

Two real browsers can exchange non-trickle SDP offers/answers manually, using `RTCPeerConnection({iceServers:[]})` and an ordered RTCDataChannel. The user supplies the signalling transport by copying text to a partner; no service credentials, STUN, TURN or public presence endpoint are added. Codes can reveal network addresses and should be exchanged privately with the intended partner.

Connection is possible only where host candidates are mutually reachable. Managed QA generated and exchanged native SDP host candidates, but the data channel did not open and no candidate pair was established. Full peer racing remains unverified, including access through LAN isolation, mainland carriers, NATs and firewalls. Internet-wide automatic discovery and reliable connectivity need tested room/signalling infrastructure and appropriate STUN/TURN services. The UI labels this an experiment and reports only two actually connected endpoints, never site-wide online counts.

The host computes both humans and AI, sends complete state roughly 15Hz and accepts the guest's bounded boolean input at the same interval. Guest input expires after 350ms without renewal. Each side announces its name/readiness; host start requires a connected channel and both ready. Guest track/lap/difficulty fields follow host snapshots. Guests can request pause; the host resumes. Unanswered offers time out after 60 seconds; the host allows 20 seconds to connect after applying an answer. Hidden pages or disconnects pause play. Channel callbacks verify their peer identity, old async completions are ignored, and peer payloads/SDP are size-limited and structurally validated. This has no rollback, prediction, server adjudication, reconnection or anti-cheat contract.

## Deployment

All game assets, AI and physics run from the existing Next.js static export with no additional runtime package, CDN font, remote game engine, Cloud Function or background presence service. Resource loading still uses hosting transfer; peer packets use the peers' network. It cannot guarantee mainland reachability beyond the existing site's hosting and the player's network. A later lobby should be a separately reviewed deployment decision, with connection lifecycle, room state and metering tested against the actual provider.

The screenshot's EdgeOne Makers announcement concerns build minutes and Cloud Functions memory-duration. This static game does not invoke a function per frame. Billing explanations belong in the delivery conversation; the game does not show hosting implementation details to players.

## Verification

Model tests cover periodic geometry, distinct colours/human counts, countdown, an independent acceleration recurrence, separate human inputs, braking priority and regeneration, overspeed recovery, all three tracks/four AI levels, finish crossing times, lap-time conservation, finished-state stability, save/ghost validation and bounded signalling. Browser checks exercise actual driving, touch release, same-keyboard input, pause/visibility, checkpoint restoration, finished records/downloads, failure states, and actual native offer/answer generation, readiness gating and unanswered-offer timeout. The full two-context readiness/state/input/disconnect test is opt-in with APEX_PEER_NETWORK=1 and requires a routable WebRTC test network; it did not pass in managed QA and is not counted as verified. Static-export and responsive checks cover bilingual metadata, content, discovery, no-script reading and small screens at enlarged text.

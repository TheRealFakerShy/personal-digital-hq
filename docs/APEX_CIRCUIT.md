# Apex Circuit

Routes: `/formula-1/apex-circuit` and `/zh/formula-1/apex-circuit`.

The main experience is 2–6-device room-code multiplayer. See [APEX_ROOMS.md](APEX_ROOMS.md) for the production Agent route, session-affinity contract, room protocol, recovery, deployment and verification. Solo practice and shared-keyboard play remain available in a collapsed practice section. Manual SDP/WebRTC controls have been removed from the game.

## Shared engine

`lib/apex-circuit.ts` supplies three original sampled closed spline circuits, automatic steering, curvature speed guides, throttle/braking, energy boost/regeneration, run-wide recovery, crossing-time lap records and six-car standings. The physics runs at a fixed 60Hz. Four AI levels use the same driving rules and read future corner speeds through a braking-distance calculation. Multiplayer marks 2–6 human seats; AI fills remaining places. Cars pass without contact. The model is an original arcade, not a vehicle-dynamics simulator.

## Practice

Up/Down/Space control player one; W/S/Shift control player two on one device. Touch pedals release on pointer-up, cancellation and blur. Inputs are scoped to the race area. P pauses practice. Visibility changes pause practice, while online races use shared room time. Native fullscreen keeps the race and pedals together.

Versioned `ljl-apex-circuit-v1` localStorage holds settings, up to twelve matching-condition personal bests with sampled ghost traces, and one solo checkpoint. Checkpoints occur about every three seconds and on pause. Restoration is explicit and starts paused. Resumed ghost traces begin at restoration. Corrupt/blocked storage preserves play; exports contain records and traces. Clear-save affects this game's records only.

## Presentation

The visitor page leads with room creation/joining, invitation, readiness and racing. Six bilingual chapters contain driving guidance, three original track descriptions, room steps, practice records and related racing tools. Implementation architecture, network/provider caveats and validation commentary stay in developer documentation and PRs. Useful transient errors remain in the UI.

The complete SVG preview, lobby controls and reading material are server-rendered; JavaScript enables racing. Both editions participate in F1, reading guides, discussion, exploration, quick/mega navigation and sitemap.

## Checks

Model checks cover periodic geometry, independent acceleration recurrence, AI completion, braking/boost/recovery, finish and lap conservation, local saves and ghost interpolation. Room checks cover authoritative independent controls, six-driver capacity, readiness, authentication, reconnect sequences, host handoff, timeout/takeover, full races and rematches. Browser checks cover separate storage contexts, actual production handlers, keyboard/touch controls, restoration, records, fullscreen, responsive layout and no-script reading. Verification scope is recorded in APEX_ROOMS.md and the delivery PR.

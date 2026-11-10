# Apex Circuit rooms

The main game now uses same-origin room-code multiplayer for 2–6 independent devices. Solo practice and shared-keyboard play remain in a separate collapsed section. The previous manual WebRTC interface is removed.

## Deployment contract

`agents/apex-room/index.ts` exports a framework-free `onRequest(context)` handler at `/apex-room`. `edgeone.json` declares `agents.dir` and a 30-second per-request timeout, preserving the existing domain redirect and Node version. Every request uses `Makers-Conversation-Id: apex2-<eight-character-room-code>`. The handler rejects mismatches between the platform-injected conversation ID and the body room code.

Makers documents session affinity for `agents/`: requests with the same conversation ID reuse one active session instance. This explicit provider contract is why room memory is placed here, rather than in a stateless Cloud/Edge Function. The handler uses the platform's parsed `context.request.body` and returns a native Response. It imports no Agent SDK and calls no model, sandbox, KV, Blob or external messaging service. No purchased server, account key, KV binding or pending KV application is required by this implementation.

References:

- [Session-level runtime and affinity](https://pages.edgeone.ai/document/agents)
- [Frameworkless handler](https://pages.edgeone.ai/document/framework-agent)
- [Routing, headers and configuration](https://pages.edgeone.ai/document/agents-quick-start)
- [Agent request/response contract](https://github.com/TencentEdgeOne/edgeone-makers-tools/blob/main/cursor/rules/makers-migration.mdc)

Agents and the existing static Next.js export coexist in the same Makers project. Git deployment must build and publish both the static export and the `agents/` directory. Ordinary `next build` verifies the frontend and types but does not emulate the Makers router or provision its production runtime. Provider session concurrency/rate/compute quotas still apply; this change does not upgrade a plan or claim unlimited free usage.

## Authoritative room state

`server/apex-room-service.ts` owns ephemeral rosters, ready flags, settings, race state and input sequences. Mutations are synchronous after body parsing, so requests cannot interleave within a mutation. There are no resident timers or async storage operations in a room transaction. The shared physics model supports 2–6 human seats and fills remaining places with AI.

- Room codes use 40 random bits. Each device independently generates a 128-bit capability token, sent in POST bodies and retained in that tab's sessionStorage. Tokens are never in URLs or public snapshots.
- Creating/joining with the same token is idempotent. Snapshots identify the device's public seat ID and acknowledge its last accepted input sequence. Reloading advances the local sequence from the acknowledgement rather than replaying stale controls.
- All present drivers must be ready; only the current host changes settings, starts, pauses or requests rematch. A settings edit clears every ready flag. Joining during an active race is reserved for existing participants reconnecting with their token.
- Each input is three booleans and an increasing safe-integer sequence. Clients cannot submit speed, distance, lap time or race snapshots. Old input sequences are ignored. Inputs older than 700ms fail safe to braking; a driver missing for five seconds receives AI control until returning.
- Requests advance the race at 60 fixed steps per second according to a shared server clock. A complete polling outage replays at most two seconds on recovery; the race does not jump minutes forward. The race timeout is 600 simulation seconds.
- The host is a room moderator, not a browser simulation authority. Present drivers can continue when the previous host leaves; moderation transfers to a remaining participant. Live race seats remain stable for reconnection. Lobby seats expire after 45 seconds without contact.
- Empty/idle room state expires after four minutes, before the documented five-minute idle instance reclamation. A room is also bounded to five hours. An expired or recycled instance returns a room-ended result and never silently recreates a split race. Room state is intentionally not durable across provider instance loss.

## Client transport and rendering

`lib/apex-room-client.ts` sends same-origin JSON POST requests and validates complete snapshots. The UI uses eight updates per second while racing and slower lobby/background updates. Each device has at most one in-flight request. User commands wait for that request and take priority over polling. Requests abort after four seconds; transient failures and 429 responses back off, respecting Retry-After. Invalid/expired membership returns a short actionable message.

`components/formula-1/apex-online-race.tsx` renders the lobby, share links, roster, controls, fullscreen, shared timing, standings and rematch. Frame interpolation smooths snapshots without authorising a client to change race results. Pedals release on pointer cancellation, focus loss and hidden tabs. Keys are scoped to the race area; new races focus it automatically. Invitations carry a room code only. Profile and recovery credentials stay local to the device.

## Verification and practical limits

Unit checks exercise six seats, capacity, idempotency, authorisation, all-ready gating, separate controls, sequence replay/acknowledgements, disconnection takeover, host handoff, pause/resume, full race completion, rematch, room isolation/expiry and the deployable Agent adapter.

Browser checks use independent Chromium contexts with separate storage. Actual fetch requests from the production export pass through a local transport adapter to the production Agent handler and room service. The adapter supplies the documented conversation context and a controllable clock; it does not inject players, positions, results or readiness. It is necessary because this managed Windows environment rejects loopback TCP connections. These tests establish application behaviour, not Tencent's live geographic/session routing or account entitlement.

After the provider deploys the PR, run `node scripts/check-apex-rooms.mjs https://www.ronaldoli.com` to exercise the real same-origin runtime with two independent credentials. Production should additionally be checked from separate devices/networks. A passed local browser suite is never reported as completed production verification.

Technical constraints and architecture stay in this document and the PR. The visitor UI contains only controls, useful race guidance and actionable status messages.

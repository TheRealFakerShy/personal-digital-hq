# Shared scores, reading metadata and a quieter editorial voice — 25 October 2026

PR #64 is confirmed in production at `9bc85fc691af`. This batch adds a runnable EdgeOne KV service and its first-party frontend integrations. It does not provision Tencent resources: live persistence requires the owner to bind `LJL_HQ` and enable `HQ_ENABLED=true` in the production project. Without both, status is offline, writes fail closed and reading counts remain hidden. No public score or view total is fabricated.

## Runtime and records

`edge-functions/api/hq/[action].ts` exposes the shared `server/hq-service.ts` Request/Response handler. It uses Web APIs, the existing game engines, original note inventory and the documented KV get/put/list contract. Keys use only letters, digits and underscores, and list calls stay at the documented 256-item maximum. All writes await storage completion.

Three existing games gain a closed online-board disclosure. Players explicitly publish a finished run. Tower modes, Circuit date/hint status and Start modes have separate weekly boards. The server replays tower placements and circuit operations, validates complete start sets, and computes the score instead of accepting a client score. Scores are fingerprinted and ranked by each pseudonymous player's best result. Planning assistance during a Tower run places it in the planning board. Undo in Circuit follows its existing effective-move rule. Every Monday at 00:00 UTC begins a new board.

KV is eventually consistent and provides no transaction here. Append-style score/reading keys avoid lost read-modify-write increments; a repeated score fingerprint reuses its event key. The per-player 30-second gate is best-effort, not atomic abuse prevention. Browsers control the observations, so recomputation is consistency checking rather than proof of human play. See the owner report for quotas, scanner limits, retention/backup needs and the path to a transactional database. Incomplete board scans do not display a purported full ranking.

Reading controls include a quiet live count for approved articles when connected. Language editions share identity, visible reading waits eight seconds, session/day/article keys deduplicate refreshes, and DNT/GPC suppress recording. Reading identifiers use session storage; public game player identifiers use separate local storage and are only transmitted on voluntary submission. Business records contain no email, password or raw IP. Cloud-provider request logs are a separate infrastructure concern. Counts are counted reading sessions, not unique people or proof of full completion.

## Reading and editorial work

All sixteen Life notes now estimate reading time from their actual Chinese/English text rather than a fixed three minutes. The verified publication date of the latest note is explicitly separated from its authored/event context; earlier dates are not invented. The reading toolbar, prose measure, line height, paragraph spacing and mobile layout are refined. Existing controls and enlarged text remain.

A source-wide scan found no generic institutional-position disclaimer. The changed passages replace repeated negative qualifications with direct descriptions: sector-time axes explain their units, pit-strategy charts describe cumulative time, fixed acceptance counts identify their sample scope, CUSD describes the next requirement discussion, and fishing/Start explain their actual experiment or timing settings. Meaningful “example”, “assumed”, “simulated” and authorship labels remain close to sources/settings. No original evidence or personal experience is removed.

The private owner report `ONLINE_SERVICES_AND_FILING_20261025.md` covers actual known infrastructure, native KV, CloudBase pricing and auth, existing Waline implementation, server regions, mainland accessibility, Beijing filing and public interaction responsibilities. It links current official primary sources and lists the precise final console configuration. It is not deployed as website copy.

## Verification

Targeted model/service tests cover game recomputation, invalid and incomplete runs, cross-request persistence, duplicate fingerprints, mode separation, concurrent reading events, bilingual canonical paths, bad origins, missing bindings, and text-length estimates. Static tests check board entrances, date/reading metadata and the existing export. Real Tencent binding, EdgeOne's function bundling and cross-browser cloud synchronization remain pending the console configuration; managed static preview alone cannot establish those. Final check totals and browser observations follow below.

### Completed checks

- Build: 104 nonempty public pages; 114 static/export checks passed. ESLint, TypeScript, formatting and whitespace checks passed; 13 targeted game/service/reading logic tests passed. The service tests use reusable KV storage doubles and independent Request objects, not a claim of real Tencent provisioning.
- Desktop managed preview at 1348 px: a Tower game completed normally, the unbound board showed its real preparation state, the latest note displayed a verified publication date, text-based estimate and functioning enlarged-text control. No live count was fabricated in the static preview.
- Responsive iframe checks: English game/board at 390 px in light mode; Chinese note at 390 px, 125% root text and the reading control at 125%, in dark mode. Both measured 375 px client and scroll width. Desktop reading proof: `docs/images/reading-services65.jpg`.
- Static preview cannot run the EdgeOne KV binding. Actual function bundling, live submissions from two visitors, eventual propagation, persistence after deployment, cloud authentication and phone/email delivery remain configuration-dependent checks. Full automated browser, physical-device, print and disabled-script runtime checks are not claimed.

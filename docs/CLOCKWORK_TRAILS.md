# Clockwork Trails

Routes: `/gaming/clockwork-trails` and `/zh/gaming/clockwork-trails`.

An original turn-based maze with six authored layouts, an editor, date variations and minimum-time search. It adds a playable medium to Gaming and the existing original-game room. It does not reproduce a specific game's encounter or measure real-world reaction time.

## Rules and state

- A seven-by-seven board contains ordinary floor, walls, slow terrain, four numbered phase gates and up to three collectible marks. Start and finish are distinct ordinary-floor cells.
- Orthogonal entry into floor, marks or gates costs one tick. Entry into slow terrain costs two ticks. Waiting costs one tick on any walkable tile, including slow terrain.
- Current phase is `(starting phase + elapsed ticks) mod 4`. A gate admits a move only when the arrival phase equals its number. The board's gate highlight describes the current phase; the rule checks arrival after the move. Waiting on or leaving a gate does not recheck admission.
- Invalid wall, boundary or gate moves spend no time and do not create a history record. Valid moves preserve collected marks. Finish requires all marks; an early visit may be left to collect the rest.
- Undo restores the full position/time/mark snapshot. Completion may be undone. Restart and layout changes reset progress. Using hints or a proposal is marked as assisted for that run; there is no leaderboard or account record.

## Search and proposal inspection

The solver expands `(position, phase, collected-mask)` using a stable binary min-heap ordered by total elapsed ticks. All action costs are positive. With three marks, the state bound is `49 × 4 × 8 = 1,568`. Later arrivals to an identical state cannot improve future completion. Search starts from actual current progress, including already spent time and marks. A proposal's first record is a normalised origin, followed by every proposed action.

The tool offers one next-action hint or one full minimum-time proposal. Equal-time routes may exist. The UI reports remaining ticks, projected total ticks and further actions separately. The proposal slider only changes the inspected board; it disables actual movement until returning to the actual board. Exported notes label actual and proposed records separately.

The default garden completes in 15 ticks. The gate corridor takes eight ticks from phase zero and six from phase two. The slow-lane straight line uses six moves/nine ticks, while the optimal ordinary-floor detour uses eight moves/eight ticks. A divided field is intentionally unreachable so editing and no-route handling can be explored.

Method reference: [Princeton Algorithms, 4th Edition — Shortest paths](https://algs4.cs.princeton.edu/44sp/index.php). The state expansion, game rules, layouts, editor and implementation are original site work.

## Editor and date variations

Editing uses native tile-tool buttons. Arrow keys move focus; Enter/Space or clicking applies the selected tool. Invalid edits preserve the design. A starting/finishing cell must already be ordinary floor. A fourth mark is rejected. Unreachable designs remain valid editable layouts, and Test layout and solve restarts from the edited start before checking.

A validated ISO date deterministically chooses one of four completion-capable templates, rotation and starting phase. The intentionally unreachable template is excluded. Rotation preserves costs, gates and adjacency; waiting at the start makes each phase offset completable. Today's button derives the date in `Asia/Singapore` through date parts rather than depending on host timezone or locale punctuation. Links encode the actual layout, so reproduction does not depend on a future date-generator change.

## Access and records

- The complete default board, six examples, rules and six bilingual article chapters export without JavaScript. Interactive controls enable after hydration.
- Board arrows/Space act only while a cell has focus. One cell participates in the Tab sequence, with native labelled buttons and focus following keyboard movement. Editor navigation moves focus without time passing. Adjacent cells and a separate large-button pad support touch play.
- The game uses explicit turn actions and needs no animation or real-time timers. A fixed phase strip, tile shapes, labels and exact tables supplement colours.
- JSON and `#trail=` links keep the design only and start a new run. CSV exports actual actions. Markdown notes include the layout, actual actions and optional current proposal. No game progress is written to account or browser storage.
- Imports validate size, version, board geometry, position types and mark limits, canonicalise fields, and retain valid progress on failure. Clipboard/download failures expose copyable content. Tokens invalidate stale asynchronous imports and clipboard responses.

Both editions are registered in the reading guide, community/discussion, Gaming entry/chapter, directory, quick/mega navigation and sitemap. The original game-room navigation, description and visual invitation include the maze while preserving the previous tower, circuit and start games.

## Verification

Model checks include hand-calculated corridors/terrain, full route replay, arrival-gate and occupied-gate waits, marker/early-finish handling, editing boundaries, rotation invariance, date reproducibility, Singapore date-boundary handling and portable records. An independent time-layer frontier schedules one- and two-tick arrivals without the implementation's transition or priority queue; it agrees on all six authored layouts and thirty deterministic mixed layouts.

Browser checks cover keyboard scope/focus, blocked actions, terrain costs, mark undo, full completion and undo, hints, current-progress solving, proposal-only preview, editing with keyboard/mouse, no-route recovery, starting phases, reproducible date exports, real JSON/CSV/notes downloads, import rejection, clipboard/download fallbacks, layout-preserving language switching, actual touch input, old-game entrances, no-script reading and 125% text at desktop/390px/320px widths.

The existing two-worker Windows build helper, offline-export transport, local browser executable configuration, screenshots and built output are QA-only and are excluded from the repository change.

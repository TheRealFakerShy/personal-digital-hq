# Rhythm Loom — 6 December 2026

Rhythm Loom adds an original bilingual music-making surface to the site: three independently repeating patterns on one eighth-note clock, original synthetic voices and a score that can be heard, edited, shared and exported. It complements Sound Room's chord arrangement with a separate rhythm editor.

## Review locations

| Surface | Path |
| --- | --- |
| English studio | `/life/rhythm-loom#rhythm-console` |
| Chinese studio | `/zh/life/rhythm-loom#rhythm-console` |
| Six illustrated studies | `#rhythm-studies` on either edition |
| Original notes | `/life/notes/leave-a-little-silence`, `/life/notes/when-loops-meet` and Chinese counterparts |
| Computed same-origin dataset | `/api/rhythm-loom.json` |
| Discovery | Home, Explore, Life, Gaming, directory, quick navigation, Life mega menu, sitemap and community identity |
| Current snapshot | `/now`, `/zh/now` and Home |

## Shared clock and independent loops

Each of three threads has 3–16 steps, a hit bitmask, an accent subset, a 0–100 level and a mute flag. The shared clock advances every `30/BPM` seconds: one eighth note, while BPM counts quarter notes. Supported tempo is 60–160 BPM. Each thread reads its own `tick % steps` position. This is a polymetric shared-step arrangement; the prose distinguishes it from different simultaneous subdivisions of one beat.

The onset generator uses a cyclic mechanical word: step i is active when `(i*hits) % steps < hits`. It produces the requested hit count and balanced circular windows, with zero/full patterns supported. A rotation moves both hits and accents, preserving the internal intervals. Choosing a new size redistributes the existing hit count, capped at the new length. Accent editing creates a hit if necessary; deleting a hit also deletes its accent. Inversion complements hits within the loop and clears accents.

Swing is 0–40%. Tick k starts at `(k + (k odd ? swing/100 : 0))*30/BPM`. Each adjacent even/odd pair retains its total duration. Accents preserve onset time while using gain 1 instead of the ordinary .68 multiplier. Gain also includes track level and master volume, bounded to 0–40%. Muted/zero-volume hits remain in the score and CSV, with an explicit audible flag.

The least common multiple of all three lengths gives the next alignment of step-zero markers. Authored counts are 12, 16, 105, 144, 8 and 2,288 ticks. The separate active-loop metric excludes mute, empty masks, zero track levels and zero master volume; no active thread gets an explicit empty-state label. These are marker alignments, not claims of minimal audible-pattern periods or simultaneous hits. Swing's pair phase can also make a full timing repeat longer than a marker alignment. Listening windows are independently bounded to 16, 32, 64 or 96 ticks.

The concentric rings show loop order and the current step. An unrolled strip places events at their actual times, including swing, and a scrollable record table exposes the same data. Palette-dependent button text and timing-strip backgrounds retain contrast in the paper palette as well as the dark palettes.

## Editing, listening and persistence

Every thread has an accessible step-button grid with a roving tab stop, arrows, Home/End and native Enter/Space. Ordinary-pulse and accent modes are explicit; Shift-click is an additional accent shortcut. Per-thread controls resize, regenerate, rotate, invert, clear, mute and change level. Undo/redo retains 24 score edits. Editing stops listening and starts a new view at tick zero.

The player creates an AudioContext only after explicit listening. It builds the same complete deterministic mono mix used by WAV export and schedules a buffer source on the audio clock. The visual cursor follows actual audio-context time. A selected timeline position seeks into that buffer; reaching the end includes a short natural tail. There is no autoplay or automatic loop restart. A 24 ms polling interval only updates state when the tick actually changes. There is no continuous decorative motion; explicit frame changes remain readable with reduced motion.

Stopping invalidates pending async resume, clears the timer, stops/disconnects the source and suppresses stale completion. Hiding the document stops listening. Unmount disposes the engine and closes its context. Browser audio failure leaves editing and WAV download available with a useful explanation. A study counts as fully heard only when its complete selected window plays from zero through natural completion; seeking or stopping cannot mark completion.

Version-1 codes retain every track, tempo, swing, volume, palette, window and cursor frame. Validation bounds numeric types, legal sizes, bitmasks, accent subsets, booleans, frame/window consistency and payload length. Invalid imports preserve active work. URL settings take precedence over a study query or local state; history updates preserve Next routing state. Cross-language links retain the complete score and frame.

`ronaldoli-rhythm-loom-v1` stores the current score, six named versions and six full-window study records in this browser. A 250 ms save interval plus page-hide/visibility flushes persist state. Storage failures offer link/JSON alternatives. These records are local, with no account-sync claim.

## Synthesis and exports

All voices are authored procedural signals, without imported recordings or music. The low drum uses an exponentially falling-frequency sine with amplitude decay. The short snap combines deterministic xorshift noise and a decaying low tone. The glass bell combines three decaying sinusoidal partials. All have a short attack, bounded length and repeatable samples. Playback and WAV share the exact 22,050 Hz mono buffer; output includes .32 seconds beyond the selected window for tails.

| Export | Contents |
| --- | --- |
| WAV | PCM format 1, mono, 22,050 Hz, 16-bit little-endian, full selected window plus natural tail |
| MIDI | Format 1 SMF, 480 ticks per quarter note, conductor tempo track and three percussion tracks on channel 10 |
| PNG | 1120×1560 rendering of the score poster |
| SVG | 560×780 rings, accents, loop lengths, tempo/swing/window and actual-time onset strip |
| CSV | Every hit's shared tick, thread, local step, seconds, accent/audible flags, gain, BPM and swing |
| Settings JSON | Supported schema version and complete restorable score code |

MIDI uses notes 36/38/42 for the three percussion parts, paired note-on/off messages, 60-tick note durations, rounded swing positions and a microseconds-per-quarter-note tempo event. Every track ends at the selected window. Velocities reflect the score's effective gain, quantised to nonzero seven-bit values. MIDI timbres depend on the receiving instrument and intentionally do not claim to reproduce the procedural WAV voices. There is no clipboard or external MIDI-device access.

## Content and continuity

Six original studies cover three/four-step alignment, even pulse spacing, three/five/seven loops, rotation, swing and sparse longer loops. Each has its own illustration, bilingual introduction and an editable question. Four longer readings explain the shared clock, onset distribution, timing versus emphasis and finite excerpts.

Two original six-paragraph bilingual Life notes, “Leave a little silence” /《留一点空白》and “When loops meet again” /《循环再相遇时》, join feeds, search, comments/reading identities and related links. They reflect on the new experiment without inventing biographical events or achievements. Now retains its 6 December 2026 date and existing profile facts, updating the building thread to Rhythm Loom, Fractal Voyage and Photon Relay.

Home/Explore now have seven native recent-studio disclosures with Rhythm Loom first. The previous six experiences remain available through native controls, including no-script browsing. Life/Gaming keep direct entrances. Both routes, metadata, accessible controls, directory, sitemap, quick navigation, Life mega menu and shared community identity are registered. Six study portraits, a separate cover and two localised social cards are reproducible from the actual score model with `scripts/generate-rhythm-assets.mjs`.

## References and validation

- [Toussaint, The Euclidean Algorithm Generates Traditional Musical Rhythms, Bridges 2005](https://archive.bridgesmathart.org/2005/bridges2005-47.html): context for evenly distributed onset patterns. The implementation is an explicit balanced modular construction, rather than a claim to implement the paper's recursive algorithm.
- [MDN, AudioBufferSourceNode.start](https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode/start): audio-clock scheduling and buffer offsets.
- [MIDI Association, Standard MIDI Files](https://midi.org/standard-midi-files) and [Microsoft's SMF byte examples](https://microsoft.github.io/MIDI/kb/midi-clipboard-formats/): file framing and timestamped note records. This work writes files; it does not implement the separate Windows clipboard convention.

Ten new core tests use independent bit-vector/clock arithmetic, brute-force marker returns, circular-window balance checks, PCM summation and a standalone SMF parser. They cover every supported loop/hit count, rotations, accent bounds, mute/master-volume semantics, codecs, actual WAV/MIDI/image/CSV data and pending-playback cancellation/disposal. Browser coverage exercises actual AudioContext use and lifecycle, explicit playback and completion, keyboard editing, failures, all six downloads, timing records, language/reload persistence, six-version capacity and no-script reading.

QA uses installed Chrome and the genuine production export through the existing offline transport. The local webpack build accommodates a reused dependency junction; deployment configuration is unchanged. New core interaction, audio, artwork, datasets and exports need no added dependency, external runtime API, downloaded sound bank or paid service. Geographic production reach remains a post-deployment measurement. Delivery follows the established owner-review PR workflow.

- The complete static suite contains 550 tests: 547 pass, three existing tests skip and none fail. The post-build model/route suite passes all 29 checks.
- The production build and TypeScript pass, with 270 verified nonempty public page exports. Changed-source ESLint and diff whitespace checks pass.
- Responsive inspection covers both languages and colour themes at 320, 390, 768, 1440 and 1920 pixels, including enlarged phone text. All 20 page-width combinations have no horizontal overflow. Desktop hero, completed editor, narrow Chinese reading and localised artwork are visually inspected. Listening controls sit above the rings so the visual cursor can be followed while sound plays.
- Browser coverage spans 100 unique checks: ten Rhythm Loom, eleven Fractal Voyage, ten Photon Relay, eight Wave Observatory, eight Form Foundry, eight Echo Atlas, seven Signal Garden, 17 Home, 12 portrait/navigation and nine profile-page checks. The initial full regression passed 99/100; one existing Chinese 320px Garden width assertion reported 331px. A matching independent 60-state layout diagnostic found no overflow, and the final complete Rhythm Loom/Garden rerun passed 17/17 after the new editor's visual polish. Garden source and its test remain unchanged.
- The repository-wide format checker retains 51 existing PRISM whitespace/newline findings outside this batch. No PRISM source is changed. Two hash-sensitive Kopi inputs are materialised from exact Git bytes for full static QA, then restored; the installed Python runtime handles RSS parsing. These accommodations make no tracked source changes.

# Pulse Loom

Original four-track drum sequencer at `/life/pulse-loom` and `/zh/life/pulse-loom`. The Life pillar, Sound Room related reading, mega navigation, quick search, content directory, reading guide, discussion registry and sitemap include both editions. No new dependency, server or remote audio asset is used.

## Pattern and timing

`PulsePattern` has a bounded name, integer tempo 50–180 BPM, integer swing 50–70%, master level 0–100 and exactly four tracks of sixteen steps. Steps are empty, soft or accented; soft velocity is half the accented velocity. Each track has its own level and mute. Cyclic shifts preserve every step value. Hit spreading distributes 0–16 onsets with cyclic gaps differing by at most one.

A loop is four quarter-note beats. Two steps form a pair: the second starts at `pairDuration * swing / 100`. Thus 50% has equal intervals and 65% delays alternate sixteenth-note onsets without changing the bar duration. The native editor cycles empty → accent → soft → empty, supports arrow/Home/End navigation and retains full-size targets inside a horizontal scroll region. A complete score overview stays visible above the track editor. Muting and soloing change the audible arrangement; toggling a solo back off unmutes all tracks.

Four authored patterns provide different densities, accent plans and swing settings. Six bilingual chapters include a working editor, four openable scores, three listening lenses, three single-variable studies, keeping/sharing work and related creation. No sampled song or artist imitation is included.

## Shared sound generation

`pulsePcm` synthesises a deterministic periodic mono bar at 44.1 kHz. Kick uses a decaying pitch trajectory; snare, hat and clap combine seeded noise, envelopes and, for snare, a tone. Every event applies velocity and track level before summation. A soft limiter bounds the mix and master level applies afterwards. Tail samples wrap into the start of the bar so they carry over across loops. Loop length rounds up to a whole sample.

`PulsePlayer` copies that same PCM into an AudioBuffer and loops it; the existing PCM WAV encoder repeats exactly the same bar four times into 16-bit output. Playback and export therefore share synthesis, levels, timing and tail treatment. Export works without AudioContext or OfflineAudioContext. The browser resamples the 44.1 kHz buffer to the output device as needed.

AudioContext is created only by Play. Live edits crossfade between sources over 20ms, preserving loop position at the same tempo and restarting the timing origin on a tempo change. Sources retire and disconnect on their ended event. Stop invalidates any pending resume, retires voices and clears the transport. Hidden pages stop; route teardown closes the context. A reduced-motion preference suppresses the changing step cursor while keeping explicit audio audition. Audio/clipboard/storage/download errors show task-specific alternatives.

## Keeping and sharing work

Versioned JSON and `#pulse=` links carry the complete pattern. Reads validate lengths, ranges and shape, strip unknown fields and clone nested rows. Imports are limited to 12KB. An asynchronous read cannot overwrite a subsequently edited or selected pattern. A new valid fragment loads the work and stops the current loop. Native links on the four score cards use this path too.

`ljl-pulse-loom-v1` keeps up to four manual saves, newest first. A valid shared fragment takes priority over the latest saved pattern. Shelf data is bounded to 50KB, duplicate IDs are ignored and entries must contain valid patterns. Saves remain browser-local; JSON and links move the work between devices. WAV downloads contain four loops; copyable JSON remains available if a download is blocked. Shelf removal affects only that saved item.

The live tempo link opens Sound Room with a new four-chord starting point at the displayed BPM, clamped to Sound Room's supported 60–140 range. It carries tempo only. Existing chord synthesis and saved Sound Room projects are unchanged.

The Mix Room link carries the complete current drum pattern into a four-bar stereo arrangement, with its displayed shared tempo. `PulseEditor` is shared by both tools; Pulse Loom continues to own its mono playback, versioned patterns, shelf and WAV exports. Mix Room adds editable chords, bus balance and aligned stereo stems. See `docs/MIX_ROOM.md` for its arrangement and audio contract.

## Validation

Model checks cover all presets, swing arithmetic, velocities and mutes, spreading and rotation invariants, deterministic finite bounded synthesis, silent arrangements, tail wrap, actual WAV header/PCM identity, versioned imports/links and bounded shelves. Native Chrome tests use actual AudioContext, AudioBuffer and source nodes to verify playback PCM, edit replacement, source retirement and context disposal. Further browser coverage includes pending-start cancellation, hidden/reduced-motion states, keyboard editing, native score links, WAV/JSON downloads, imports and stale reads, shelf reload/removal, shared fragments, blocked operations, tempo bridging, responsive themes and no-script reading.

QA serves the real static export through the existing local transport. Checks target the existing checkout and the explicit change manifest, rather than representing a fresh-main full-repository suite or a production deployment.

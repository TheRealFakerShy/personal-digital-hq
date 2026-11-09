# Sound Room

An original bilingual browser synthesiser at `/life/sound-room` and `/zh/life/sound-room`.

## Scope and authorship

The page adds a sound-making dimension to Life and the creative workshops. Its six authored sections cover listening, an editable four-step composition, pitch/voicing/timing, three listening exercises, creative connections and the method. It makes no claims about the owner’s vocal range, performances or recordings. All sounds are generated from the declared settings; no microphone or third-party audio is used.

## Score

- Twelve selectable tonics; major and natural-minor diatonic triads. Four degrees, two beats per step, 60–140 BPM.
- Root position and two inversions rotate the bottom notes upward by an octave. Together/arpeggio controls note onsets while retaining step boundaries.
- MIDI 60 is C4 and MIDI 69 is A4=440 Hz. Frequencies follow twelve-tone equal temperament. Chromatic labels use fixed enharmonic pairs rather than complete key-specific spelling.
- Sine/triangle oscillators, 18 ms attack and 120 ms release inside each note. The level is divided among three voices. WAV and live playback use the same schedule and envelopes.
- A 35 ms gap precedes each step boundary; the total output includes 150 ms after the final boundary. The timeline shows generated note events, not measured microphone or spectral data.

## Audio lifecycle and files

`SoundPlayer` creates a live AudioContext only after a play/audition action. A reusable context schedules each run against audio time; epoch guards stop stale resumes and callbacks. Stop fades the current run, ends its oscillators and disconnects the run’s output. Editing, hash restoration, backgrounding and departure stop playback. Departure closes the live context. Audio completion stops the run automatically.

WAV export uses OfflineAudioContext and a mono 44.1 kHz, signed 16-bit PCM RIFF/WAVE encoder. It does not create a live playback context. A manual link retains the latest generated WAV. Unsupported or failed audio leaves configuration/notes available.

Versioned sharing links and JSON recipes validate every enum, degree and range. JSON can be reloaded; malformed or oversized files retain the current settings. The pinned reference clones all settings and lasts on the page. No backend, recordings or new browser-storage schema is introduced.

## Integration and sources

Life and its chapter index, the Edition Atelier and creative notebook, mega navigation, quick search, Explore/reading catalogue, shared discussion/reading identity, bilingual metadata, article guide and sitemap include the new destination. The default score, settings, note/frequency table and authored text remain readable without scripts.

Primary implementation references, inspected 10 November 2026 (Singapore date):

- W3C Web Audio API Recommendation, 17 June 2021: https://www.w3.org/TR/2021/REC-webaudio-20210617/
- Microsoft RIFF overview: https://learn.microsoft.com/en-us/windows/win32/xaudio2/resource-interchange-file-format--riff-

## Checks

The model suite covers known pitches/triads, all 504 tonic/mode/degree/inversion combinations, bounded timing, links/recipes, reference cloning and PCM headers/samples. Browser checks cover silent initial load, real playback lifecycle, stop/edit/visibility/departure, automatic completion, actual WAV decode and sample energy, zero-level silence, JSON/notes, malformed settings, unsupported audio, language links, keyboard controls, both themes/viewport classes at enlarged text, and no-script reading.

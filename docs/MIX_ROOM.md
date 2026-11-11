# Mix Room

Bilingual four-bar music workbench at `/life/mix-room` and `/zh/life/mix-room`. It combines the visitor's current Pulse Loom drums or Sound Room chords into an editable stereo arrangement. No dependency, sampled audio, remote runtime or paid resource is added.

## Arrangement and existing-tool bridges

`MixState` holds a bounded title, a complete `PulsePattern`, complete `SoundState`, drum/chord bus gains, master and stereo width. Tempo must agree across both sources and remains within Sound Room's 60–140 BPM range. All gains/width are integer 0–100; source levels retain their existing bounds. The Pulse Loom entry displays the actual clamped shared tempo and retains every track/step/source level. Sound Room carries its current root, mode, inversions, voicing, degrees, source level and tempo. The other source starts from Mix Room's default.

The shared `PulseEditor` now serves Pulse Loom and Mix Room: score overview, accessible step cycles, arrow/Home/End navigation, levels, mute/solo, hit spreading and cyclic shifts. It is a controlled component; each parent owns playback, import invalidation and project state. Pulse Loom keeps its existing presets, persistence, exports and live audio engine. Sound Room keeps its existing chord audition and two-beat standalone scheduling.

Each Mix Room chord spans one four-beat bar, and the drum loop repeats four times. One drum bar rounds up to a whole 44.1 kHz sample; chord starts and arpeggio offsets use that same bar length. Consequently every part has the same exact frame count and origin. Transferring a standalone Sound Room arrangement preserves its musical settings while changing each chord's span to four beats and resynthesising it on the mix clock.

## Synthesis, stereo and exports

Drums use the existing deterministic periodic Pulse PCM. Chords use the existing triad/voicing plan, with sine or triangle samples, a short attack and release, and the retained source level. Each source remains bounded to unit amplitude. The mix uses linear equal-power panning: width zero centres both parts; width 100 places drums left and chords right. Bus gains apply independently, followed by a fixed half-scale headroom factor and master gain. No per-export normalisation or nonlinear final limiter changes the relationship between stems and mix.

`renderMix` returns stereo Float32 samples for the complete mix, drum stem or chord stem. Stems retain bus levels, source levels, master and pan; they add to the mix before PCM quantisation. All exports have the same number of samples. WAV interleaves left/right samples, uses the existing 16-bit PCM encoding, and sets stereo channel count, byte rate and block alignment. Quantisation can make the sum of two decoded stems differ from the decoded mix by a small rounding residue.

`MixPlayer` loops the same stereo PCM used for export in a native AudioBuffer. Live edits crossfade source buffers over 20ms. At unchanged tempo, replacement retains the loop origin and position; tempo changes establish a new origin. Retired sources stop and disconnect. Stop invalidates a pending resume; hidden pages stop; teardown closes the AudioContext. Reduced motion suppresses bar/step cursor changes while retaining explicit audio playback. Playback starts only after Play.

## Projects and error handling

Versioned JSON and bounded `#mix=` links preserve the complete arrangement. Readers require valid matching tempos and nested source data, clone supported fields and discard unknown ones. Files are limited to 16KB and fragments to 24KB. Asynchronous import tokens prevent a late read from replacing subsequent edits/presets. Valid fragment changes stop the current loop and load the incoming project.

`ljl-mix-room-v1` keeps one explicitly saved browser-local project. An incoming shared project takes priority over that save. Clipboard and download failures expose copyable project data; unavailable AudioContext or storage does not prevent pure WAV generation. These operations have no server side effect.

## Content and verification

Six localized chapters provide the full editor, three original arrangements, listening/placement guidance, three one-layer studies, mix/stem/project workflows and related creation. Update the Life entry, navigation/search, reading/discussion registry and sitemap. Existing Pulse Loom and Sound Room related-content sections now lead into the combined workbench.

Model checks cover preset validity and cloning, source bridge fidelity, common tempo/sample lengths, independently calculated chord samples, arpeggio entry, centre/full-width channels, stem addition, gain isolation/silence/headroom, repeated drum bars, actual stereo WAV structure/interleaving and bounded versioned formats. Browser checks use native AudioContext/AudioBuffer/source nodes for playback PCM, live edits, pending-start cancellation, retirement and disposal. They also exercise both existing-tool bridges, chord controls, the shared drum editor, aligned file downloads, projects/imports/late reads, storage/share failures, hidden/reduced-motion states, preset links, no JavaScript and responsive themes. The existing Pulse Loom and Sound Room browser suites run alongside the new suite.

Validation targets the existing local checkout and explicit delivery manifest. The browser transport serves the real static export; the results are not a fresh-main full-repository suite or a production deployment.

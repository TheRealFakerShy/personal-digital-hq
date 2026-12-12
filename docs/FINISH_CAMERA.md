# Finish Camera / 终点判读室

The English and Chinese routes live under `/formula-1/finish-camera` and `/zh/formula-1/finish-camera`. These original, fictional scenes use a self-contained timing convention. No official results, telemetry, car liveries or external camera data are used.

## Reading a frame

Each car has length 5 m and travels left at a constant 180–324 km/h. A lane holds an integer nose time A in [0,60] ms and a speed V in km/h. At time T the remaining distance in metres is (A−T)V/3600. Negative distances are past the line. The road projection places the finish at x=425 with 50 drawing units per metre. The near edge of the illustrated nose is the timing reference. Fast cars can partially leave the road view after finishing.

The continuous strip lays the cross sections at the finish from left to right. Constant velocity permits a direct affine map from each longitudinal body coordinate to its arrival time. At 4.8 drawing units per millisecond a car extends from A to A+18000/V ms. Horizontal lengths are durations. The strip covers −30 through 170 ms to retain all tails. Road playback and the two cursors cover −30 through 100 ms. The optional arrival ruler shows a 20 ms window centred on the playhead, one tenth of the strip's time span.

The independent clock samples at integer phase P plus a multiple of step S. Steps are 1, 2, 5, 10 and 20 ms. P lies in [0,S). A nose on the line counts. The first positive check H is P+S·ceil((A−P)/S), giving the interval (H−S,H]. Actual and sampled ranks separately count strictly earlier arrivals plus one. Earliest readings shared by multiple lanes cannot prove a single winner. The challenge deliberately includes both kinds of calls. Each five-round set is deterministic by seed. Answers are held only for the active set and are excluded from shared URLs.

## Keeping and sharing

- `finish` contains the validated numeric tuple version, three arrival/speed pairs, step, phase, playhead and reference. `set` holds the challenge seed. A valid URL wins over local state. The desk's other-language link preserves both.
- `ljl-finish-v1` stores the current frame, five saved frames and challenge seed in this browser. Invalid links fall back to a previous or default frame. Import reads the frame code only. A blocked storage write leaves the interactive controls and explicit links available.
- SVG and 2160 × 2060 PNG capture the two main views. Motion SVG replays the full road interval and strip cursor in a six-second loop. CSV contains the three timing records and distances at both cursors. JSON includes the settings code and numerical readings. The optional ruler and challenge answers stay outside the picture.
- `/api/finish-camera.json` is a force-static GET with eight bilingual studies, three readings each and 131 per-millisecond frames per race. The desk renders directly from the local model. All artwork is same-origin. No runtime fetch or account is needed for this feature.
- The server-rendered page includes the default drawing, readings, eight illustrated scenarios and links. Playback starts only on request and pauses in a hidden tab. Each interaction has a keyboard alternative.

## Maintenance

Generate artwork with `node scripts/generate-finish-art.mjs` using the project's existing Sharp and TypeScript packages. Fonts for the social card should include Chinese glyphs. The road and strip artwork is generated from the same original vector bodies as the browser downloads.

After static export run `node --test tests/finish-camera.test.mjs` and `playwright test finish-camera.spec.ts`. The tests check clock boundaries, 5,000 generated rounds, distance examples, projection, settings, the built dataset, actual browser downloads, bilingual sharing, denied storage, touch, reduced motion and script-free reading. Geographic connectivity still depends on the deployed domain and network path.

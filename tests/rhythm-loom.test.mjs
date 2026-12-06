import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

function moduleAt(path, imports = {}) { const exports = {}; new Function("exports", "require", ts.transpileModule(readFileSync(path, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(exports, name => { if (!(name in imports)) throw new Error(name); return imports[name]; }); return exports; }
const m = moduleAt("lib/rhythm-loom.ts"), audio = moduleAt("lib/rhythm-audio.ts", { "./rhythm-loom": m }), midi = moduleAt("lib/rhythm-midi.ts", { "./rhythm-loom": m });
const { initialRhythm, rhythmPreset, rhythmStudies, euclideanRhythm, rotateRhythm, resizeRhythm, toggleRhythm, rhythmPulses, rhythmCycle, rhythmEvents, rhythmTime, validRhythm, encodeRhythm, decodeRhythm, rhythmSVG, rhythmCSV } = m;
const vector = t => Array.from({ length: t.steps }, (_, i) => Math.floor(t.mask / 2 ** i) % 2);
function independentEvents(s) { const values = []; for (let n = 0; n < s.window; n++) for (let i = 0; i < 3; i++) { const t = s.tracks[i], step = n - Math.floor(n / t.steps) * t.steps; if (vector(t)[step]) { const accent = Math.floor(t.accents / 2 ** step) % 2 === 1; values.push({ tick: n, track: i, step, time: n * 30 / s.bpm + (n % 2 ? s.swing * .3 / s.bpm : 0), accent, audible: !t.muted && t.level > 0 && s.volume > 0, gain: t.muted ? 0 : t.level / 100 * s.volume / 100 * (accent ? 1 : .68) }); } } return values; }

test("every supported Euclidean rhythm has the requested hits and balanced circular windows", () => {
  for (let n = 3; n <= 16; n++) for (let hits = 0; hits <= n; hits++) { const mask = euclideanRhythm(n, hits), t = { steps: n, mask }, bits = vector(t); assert.equal(bits.reduce((a, b) => a + b, 0), hits); assert.equal(rhythmPulses(mask), hits); for (let width = 1; width <= n; width++) { const counts = bits.map((_, start) => Array.from({ length: width }, (_, j) => bits[(start + j) % n]).reduce((a, b) => a + b, 0)); assert.ok(Math.max(...counts) - Math.min(...counts) <= 1); } }
  assert.deepEqual(vector({ steps: 8, mask: euclideanRhythm(8, 3) }), [1, 0, 0, 1, 0, 0, 1, 0]); assert.throws(() => euclideanRhythm(2, 1)); assert.throws(() => euclideanRhythm(8, 9));
});

test("rotations, resizing and accent edits preserve valid masks and intended onset relationships", () => {
  for (let n = 3; n <= 16; n++) { const track = { steps: n, mask: euclideanRhythm(n, Math.floor(n / 2)), accents: 1, level: 80, muted: false }, shifted = rotateRhythm(track, 1); assert.deepEqual(vector(shifted), [vector(track).at(-1), ...vector(track).slice(0, -1)]); assert.deepEqual(rotateRhythm(shifted, -1), track); assert.deepEqual(rotateRhythm(track, n), track); assert.equal(shifted.accents, 2); const resized = resizeRhythm(track, 3); assert.ok(resized.mask < 8); assert.ok((resized.accents & resized.mask) === resized.accents); }
  const empty = { steps: 4, mask: 0, accents: 0, level: 60, muted: false }, accent = toggleRhythm(empty, 2, true); assert.equal(accent.mask, 4); assert.equal(accent.accents, 4); assert.deepEqual(toggleRhythm(accent, 2), empty);
});

test("marker alignment uses the independent brute-force return, with silent threads excluded from the active count", () => {
  const expected = [12, 16, 105, 144, 8, 2288];
  rhythmStudies.forEach((_, i) => { const s = rhythmPreset(i); let returnTick = 1; while (!s.tracks.every(t => returnTick % t.steps === 0)) returnTick++; assert.equal(rhythmCycle(s), returnTick); assert.equal(returnTick, expected[i]); });
  const s = rhythmPreset(2); s.tracks[2].muted = true; assert.equal(rhythmCycle(s, true), 15); s.tracks[1].mask = 0; assert.equal(rhythmCycle(s, true), 3); s.volume = 0; assert.equal(rhythmCycle(s, true), 1);
});

test("onset records match an independent clock/bit-vector oracle and swing preserves each pair's duration", () => {
  for (let index = 0; index < 6; index++) for (const swing of [0, 17, 40]) { const s = { ...rhythmPreset(index), swing, window: 96 }, actual = rhythmEvents(s), expected = independentEvents(s); assert.equal(actual.length, expected.length); actual.forEach((e, i) => { assert.ok(Math.abs(e.time - expected[i].time) < 1e-12); assert.deepEqual({ ...e, time: 0 }, { ...expected[i], time: 0 }); }); for (let n = 0; n < 96; n += 2) { assert.ok(Math.abs(rhythmTime(s, n + 2) - rhythmTime(s, n) - 60 / s.bpm) < 1e-12); assert.ok(rhythmTime(s, n + 1) > rhythmTime(s, n)); } }
  const s = { ...initialRhythm, volume: 0 }; assert.ok(rhythmEvents(s).every(e => !e.audible)); assert.ok(rhythmEvents(initialRhythm).some(e => e.track === 2 && !e.audible));
});

test("codecs strictly bound sizes, bits, accent subsets and frames without silently coercing settings", () => {
  for (let i = 0; i < 6; i++) { const s = rhythmPreset(i); assert.ok(validRhythm(s)); assert.deepEqual(decodeRhythm(encodeRhythm(s)), s); }
  for (const patch of [{ bpm: 59 }, { bpm: 161 }, { swing: 41 }, { volume: -1 }, { window: 128 }, { palette: 4 }, { frame: 33 }, { bpm: "100" }]) assert.equal(validRhythm({ ...initialRhythm, ...patch }), false);
  for (const bad of [{ steps: 17 }, { mask: 8 }, { accents: 2 }, { level: 101 }, { muted: 1 }]) { const tracks = structuredClone(initialRhythm.tracks); Object.assign(tracks[0], bad); assert.equal(validRhythm({ ...initialRhythm, tracks }), false); }
  for (const input of [null, "x".repeat(601), "{}", "[]", encodeRhythm(initialRhythm).replace("[1,100", "[2,100")]) assert.equal(decodeRhythm(input), null);
});

test("WAV contains the actual deterministic mono PCM mix, a natural tail and finite headroom", () => {
  const s = { ...rhythmPreset(4), window: 16 }, pcm = audio.renderRhythmAudio(s), wav = Buffer.from(audio.rhythmWAV(s)); assert.equal(wav.subarray(0, 4).toString(), "RIFF"); assert.equal(wav.subarray(8, 12).toString(), "WAVE"); assert.equal(wav.readUInt32LE(4), wav.length - 8); assert.equal(wav.readUInt16LE(20), 1); assert.equal(wav.readUInt16LE(22), 1); assert.equal(wav.readUInt32LE(24), 22050); assert.equal(wav.readUInt32LE(40), pcm.length * 2); assert.equal(pcm.length, Math.ceil((s.window * 30 / s.bpm + .32) * 22050));
  const voices = [0, 1, 2].map(i => audio.rhythmVoice(i)); for (const sample of [67, 201, 2553, 16500, 40000, 64001]) { let sum = 0; for (const event of independentEvents(s)) if (event.audible) { const local = sample - Math.round(event.time * 22050); if (local >= 0 && local < voices[event.track].length) sum += voices[event.track][local] * event.gain; } assert.ok(Math.abs(sum - pcm[sample]) < 2e-8); assert.equal(wav.readInt16LE(44 + sample * 2), Math.round(pcm[sample] * 32767)); }
  assert.deepEqual(audio.renderRhythmAudio(s), pcm);
  const maximal = { ...initialRhythm, bpm: 160, swing: 40, volume: 40, window: 96, tracks: [0, 1, 2].map(() => ({ steps: 3, mask: 7, accents: 7, level: 100, muted: false })) }; let peak = 0; for (const value of audio.renderRhythmAudio(maximal)) { assert.ok(Number.isFinite(value)); peak = Math.max(peak, Math.abs(value)); } assert.ok(peak > .1 && peak < 1); assert.ok(audio.renderRhythmAudio({ ...s, volume: 0 }).every(value => value === 0));
});

function readMIDI(buffer) {
  const bytes = Buffer.from(buffer); assert.equal(bytes.subarray(0, 4).toString(), "MThd"); assert.equal(bytes.readUInt32BE(4), 6); assert.equal(bytes.readUInt16BE(8), 1); assert.equal(bytes.readUInt16BE(10), 4); assert.equal(bytes.readUInt16BE(12), 480); let at = 14; const tracks = [];
  while (at < bytes.length) { assert.equal(bytes.subarray(at, at + 4).toString(), "MTrk"); const end = at + 8 + bytes.readUInt32BE(at + 4); at += 8; let tick = 0; const events = []; while (at < end) { let delta = 0, value; do { value = bytes[at++]; delta = delta * 128 + (value & 127); } while (value & 128); tick += delta; const status = bytes[at++]; if (status === 255) { const type = bytes[at++], size = bytes[at++], data = [...bytes.subarray(at, at + size)]; at += size; events.push({ tick, type, data }); } else { assert.ok(status === 0x99 || status === 0x89); events.push({ tick, status, note: bytes[at++], velocity: bytes[at++] }); } } assert.equal(at, end); tracks.push(events); } return tracks;
}

test("MIDI parses independently with correct tempo, delta times, swing positions, velocities and paired note-offs", () => {
  for (let index = 0; index < 6; index++) { const s = { ...rhythmPreset(index), swing: 17, window: 64 }, tracks = readMIDI(midi.rhythmMIDI(s)), tempo = tracks[0][0].data.reduce((a, b) => a * 256 + b, 0); assert.equal(tempo, Math.round(60000000 / s.bpm)); for (let i = 0; i < 3; i++) { const expected = independentEvents(s).filter(e => e.track === i && e.audible), notes = tracks[i + 1].filter(e => e.status === 0x99), offs = tracks[i + 1].filter(e => e.status === 0x89); assert.equal(notes.length, expected.length); assert.equal(offs.length, notes.length); notes.forEach((e, n) => { assert.equal(e.tick, expected[n].tick * 240 + (expected[n].tick % 2 ? 41 : 0)); assert.equal(e.note, [36, 38, 42][i]); assert.equal(e.velocity, Math.max(1, Math.round(expected[n].gain * 127))); assert.equal(offs[n].tick, e.tick + 60); assert.equal(offs[n].note, e.note); }); assert.equal(tracks[i + 1].at(-1).type, 47); assert.equal(tracks[i + 1].at(-1).tick, s.window * 240); } }
});

test("the player invalidates a pending resume, uses the same mixed buffer and releases its audio resources", async () => {
  const previous = globalThis.AudioContext, contexts = []; let resume;
  class FakeContext { currentTime = 0; sources = []; closed = false; constructor() { contexts.push(this); } resume() { return new Promise(resolve => { resume = resolve; }); } createBuffer(channels, length, rate) { assert.equal(channels, 1); return { length, sampleRate: rate, copyToChannel(samples) { this.samples = samples; } }; } createBufferSource() { const source = { connect() {}, disconnect() { this.disconnected = true; }, start(...args) { this.args = args; }, stop() { this.stopped = true; }, onended: null }; this.sources.push(source); return source; } close() { this.closed = true; return Promise.resolve(); } }
  globalThis.AudioContext = FakeContext; const ticks = []; let ended = 0; const player = audio.createRhythmPlayer(t => ticks.push(t), () => ended++);
  try { const first = player.play(initialRhythm, 0); player.stop(); resume(); await first; assert.equal(contexts[0].sources.length, 0); const next = player.play(initialRhythm, 4); resume(); await next; const source = contexts[0].sources[0]; assert.equal(source.args[1], rhythmTime(initialRhythm, 4)); assert.deepEqual(source.buffer.samples, audio.renderRhythmAudio(initialRhythm)); assert.equal(ticks.at(-1), 4); source.onended(); assert.equal(ended, 1); assert.equal(ticks.at(-1), initialRhythm.window); assert.ok(source.stopped && source.disconnected); player.dispose(); assert.ok(contexts[0].closed); } finally { player.dispose(); globalThis.AudioContext = previous; }
});

test("SVG and CSV preserve genuine patterns and timing, with muted onsets explicitly retained", () => {
  const s = rhythmPreset(4), rows = rhythmCSV(s).trim().split("\n"), expected = independentEvents(s); assert.equal(rows.length, expected.length + 1); rows.slice(1).forEach((row, i) => { const values = row.split(",").map(Number); assert.equal(values[0], expected[i].tick); assert.ok(Math.abs(values[3] - expected[i].time) < 1e-12); assert.equal(values[5], +expected[i].audible); }); const svg = rhythmSVG(s); assert.ok(svg.includes('viewBox="0 0 560 780"')); assert.ok(svg.includes("8 / 8 / 8 STEPS")); assert.ok(svg.includes("30% SWING")); assert.equal((svg.match(/<circle/g) ?? []).length, 3 + 24 + expected.length);
});

test("production output includes both studios, six original studies, two notes and the computed dataset", () => {
  for (const prefix of ["", "zh/"]) { const html = readFileSync(`out/${prefix}life/rhythm-loom.html`, "utf8"); assert.ok(html.includes('id="rhythm-console"')); assert.ok(html.includes('id="rhythm-studies"')); for (let i = 0; i < 6; i++) assert.ok(html.includes(`?study=${i}`)); for (const slug of ["leave-a-little-silence", "when-loops-meet"]) { assert.ok(html.includes(`/life/notes/${slug}`)); assert.ok(readFileSync(`out/${prefix}life/notes/${slug}.html`, "utf8").includes("2026")); } }
  const api = JSON.parse(readFileSync("out/api/rhythm-loom.json", "utf8")); assert.equal(api.studies.length, 6); api.studies.forEach((p, i) => { assert.deepEqual(p.scene, rhythmPreset(i)); assert.deepEqual(p.events, rhythmEvents(p.scene)); });
  for (const file of ["out/index.html", "out/zh.html", "out/explore.html", "out/zh/explore.html", "out/life.html", "out/zh/life.html", "out/gaming.html", "out/zh/gaming.html", "out/sitemap.xml"]) assert.ok(readFileSync(file, "utf8").includes("rhythm-loom"), file);
  for (const file of ["out/feed.json", "out/feed.xml"]) { const feed = readFileSync(file, "utf8"); assert.ok(feed.includes("leave-a-little-silence")); assert.ok(feed.includes("when-loops-meet")); }
});

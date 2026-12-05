import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const model = {};
new Function("exports", ts.transpileModule(readFileSync("lib/wave-observatory.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(model);
const { createWave, stepWave, waveAt, wavePreset, waveMedium, waveWidth: W, waveHeight: H, waveHorizon, encodeWave, decodeWave, initialWaveScene, waveCSV, waveSVG, waveSnapshot, waveColour } = model;

test("the unforced grid follows an independently derived exact discrete sine mode", () => {
  const engine = createWave(wavePreset(0)), q = engine.medium.coefficient[0]; engine.medium.sources = []; engine.medium.loss.fill(0);
  const kx = Math.PI * 3 / (W - 1), ky = Math.PI * 2 / (H - 1), omega = Math.acos(1 - 2 * q * (Math.sin(kx / 2) ** 2 + Math.sin(ky / 2) ** 2));
  const shape = Float64Array.from(engine.current, (_, i) => Math.sin(kx * (i % W)) * Math.sin(ky * Math.floor(i / W)));
  engine.current.set(shape); engine.previous.set(shape.map(u => u * Math.cos(omega)));
  stepWave(engine, 120);
  for (let i = 0; i < shape.length; i++) assert.ok(Math.abs(engine.current[i] - shape[i] * Math.cos(120 * omega)) < 2e-13);
});

test("variable-medium divergence agrees with an independent undirected-edge assembly", () => {
  const recipe = { ...wavePreset(5), walls: [30 + 22 * W, 31 + 22 * W] }, engine = createWave(recipe); engine.medium.sources = [];
  for (let i = 0; i < engine.current.length; i++) {
    const x = i % W, y = Math.floor(i / W), open = x > 0 && x < W - 1 && y > 0 && y < H - 1 && !engine.medium.solid[i];
    engine.current[i] = open ? Math.sin(i * .13) * .2 : 0; engine.previous[i] = open ? Math.cos(i * .17) * .15 : 0;
  }
  const before = engine.current.slice(), previous = engine.previous.slice(), flux = new Float64Array(before.length), { coefficient: q, solid, loss } = engine.medium;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = x + y * W;
    for (const j of [x < W - 1 ? i + 1 : -1, y < H - 1 ? i + W : -1]) if (j >= 0 && !solid[i] && !solid[j]) {
      const transfer = (q[i] + q[j]) / 2 * (before[j] - before[i]); flux[i] += transfer; flux[j] -= transfer;
    }
  }
  stepWave(engine);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = x + y * W, expected = solid[i] ? 0 : (2 * before[i] - (1 - loss[i] / 2) * previous[i] + flux[i]) / (1 + loss[i] / 2);
    assert.ok(Math.abs(engine.current[i] - expected) < 2e-16);
  }
});

test("all six studies stay finite at parameter extremes and replay is deterministic", () => {
  for (let preset = 0; preset < 6; preset++) for (const upper of [false, true]) {
    const recipe = { ...wavePreset(preset), speed: upper ? 120 : 60, period: upper ? 48 : 12, damping: upper ? 12 : 0, gap: upper ? 8 : 2, phase: upper ? 180 : 0 };
    const engine = waveAt(recipe, waveHorizon);
    assert.ok(engine.trace.every(row => Object.values(row).every(Number.isFinite))); assert.ok(Math.max(...engine.trace.map(row => row.peak)) < 20);
    assert.equal(engine.trace.length, waveHorizon + 1);
    for (let i = 0; i < engine.current.length; i++) { assert.ok(Number.isFinite(engine.current[i])); if (engine.medium.solid[i]) assert.equal(engine.current[i], 0); }
  }
  const recipe = { ...wavePreset(3), pulses: [[60 + 30 * W, 181]], walls: [80 + 28 * W] }, full = waveAt(recipe, 230), chunked = createWave(recipe);
  for (const n of [11, 0, 89, 100, 30]) stepWave(chunked, n);
  assert.deepEqual(chunked.current, full.current); assert.deepEqual(chunked.trace, full.trace);
  const frozen = waveSnapshot(full); stepWave(full, 8); assert.equal(frozen.step, 230); assert.equal(frozen.trace.length, 231); assert.notDeepEqual(frozen.current, full.current);
});

test("the two sources obey superposition and a pulse has a finite numerical domain of dependence", () => {
  for (const phase of [0, 180]) {
    const recipe = { ...wavePreset(2), phase }, together = waveAt(recipe, 100), one = createWave(recipe), two = createWave(recipe);
    one.medium.sources = [one.medium.sources[0]]; two.medium.sources = [two.medium.sources[1]]; stepWave(one, 100); stepWave(two, 100);
    together.current.forEach((u, i) => assert.ok(Math.abs(u - one.current[i] - two.current[i]) < 2e-14));
  }
  const pulse = waveAt(wavePreset(0), 12);
  pulse.current.forEach((u, i) => { if (Math.abs(i % W - 24) + Math.abs(Math.floor(i / W) - 30) >= 12) assert.equal(u, 0); });
});

test("openings contain the requested number of cells and the slow patch uses the stated speed", () => {
  for (let gap = 2; gap <= 8; gap++) {
    const slit = waveMedium({ ...wavePreset(3), gap }); assert.equal(Array.from({ length: H }, (_, y) => slit.solid[42 + y * W]).filter(n => !n).length, gap * 2);
    const passage = waveMedium({ ...wavePreset(4), gap }); assert.equal(Array.from({ length: H }, (_, y) => passage.solid[42 + y * W]).filter(n => !n).length, gap);
  }
  const lens = waveMedium(wavePreset(5)); assert.ok(Math.abs(Math.sqrt(lens.coefficient[53 + 30 * W] / lens.coefficient[20 + 30 * W]) - .6) < 1e-15);
  assert.ok(Math.max(...lens.coefficient) * 2 < 1);
});

test("bounded settings preserve barriers, timed pulses, probes, step and every display choice", () => {
  const scene = { ...initialWaveScene, frame: 479, palette: 2, gain: 400, squared: true, recipe: { ...wavePreset(5), walls: [10 + 10 * W, 11 + 10 * W], probes: [20 + 20 * W, 40 + 40 * W], pulses: [[15 + 15 * W, 450]] } }, code = encodeWave(scene);
  assert.deepEqual(decodeWave(code), scene);
  for (const bad of [undefined, "", code + ".x", code.replace(/^1\./, "2."), code.replace("5,100,24", "6,100,24"), code.replace("5,100,24", "5,121,24"), code.replace("5,100,24", "5,100,13"), code.replace("479,2,400,1", "481,2,400,1"), code.replace("479,2,400,1", "479,3,400,1"), code.replace("479,2,400,1", "479,2,401,1"), code.replace("970,971", "970,970"), code.replace("1455,450", "1455,451"), "x".repeat(1501)]) assert.equal(decodeWave(bad), null, String(bad));
});

test("CSV keeps raw probe values and SVG/data display changes leave the numerical field intact", () => {
  const engine = waveAt(wavePreset(2), 100), before = engine.current.slice(), csv = waveCSV(engine).trim().split("\n");
  assert.equal(csv.length, 102); csv.slice(1).forEach((line, i) => assert.deepEqual(line.split(",").map(Number), Object.values(engine.trace[i])));
  const sample = engine.trace.at(-1); assert.equal(sample.a, engine.current[engine.recipe.probes[0]]); assert.equal(sample.b, engine.current[engine.recipe.probes[1]]);
  for (let palette = 0; palette < 3; palette++) for (const squared of [false, true]) {
    const scene = { ...initialWaveScene, recipe: engine.recipe, frame: engine.step, palette, squared, gain: 400 }, svg = waveSVG(engine, scene);
    assert.equal((svg.match(/<rect /g) ?? []).length, W * H + 1); assert.doesNotMatch(svg, /NaN|Infinity/); assert.deepEqual(engine.current, before);
    for (const value of [-100, -1, 0, .1, 100]) assert.ok(waveColour(value, scene).every(n => n >= 0 && n <= 255));
  }
});

test("the production export includes both workbenches, note, feeds, discovery and real API samples", () => {
  for (const prefix of ["", "zh/"]) {
    const html = readFileSync(`out/${prefix}life/wave-observatory.html`, "utf8"); assert.match(html, /id="wave-console"/); assert.match(html, /id="wave-studies"/); assert.match(html, /life\/notes\/when-a-wave-returns/);
    assert.match(readFileSync(`out/${prefix}life/notes/when-a-wave-returns.html`, "utf8"), /life\/wave-observatory/);
    assert.ok(JSON.parse(readFileSync(`out/${prefix}feed.json`, "utf8")).items.some(note => note.url.endsWith("/life/notes/when-a-wave-returns")));
    for (const path of [prefix ? "out/zh.html" : "out/index.html", `out/${prefix}explore.html`, `out/${prefix}life.html`, `out/${prefix}gaming.html`]) assert.match(readFileSync(path, "utf8"), /id="wave-observatory-feature"/);
  }
  const data = JSON.parse(readFileSync("out/api/wave-observatory.json", "utf8")); assert.equal(data.studies.length, 6);
  data.studies.forEach((study, i) => { assert.deepEqual(study.lastReading, waveAt(wavePreset(i), study.frame).trace.at(-1)); assert.equal(study.traceCSV.trim().split("\n").length, study.frame + 2); });
});

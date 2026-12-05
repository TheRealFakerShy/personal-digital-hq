import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const model = {};
new Function("exports", ts.transpileModule(readFileSync("lib/fractal-voyage.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(model);
const { initialFractal, fractalPreset, fractalEscape, fractalOrbit, fractalRadius, fractalPoint, fractalPixel, zoomFractal, panFractal, fractalSpec, fractalRows, renderFractal, fractalColour, validFractalSpec, validFractalScene, encodeFractal, decodeFractal, fractalRenderKey, fractalOrbitCSV, fractalSamplesCSV, fractalOrbitSVG } = model;

// Independent polar-complex multiplication and magnitude checks avoid the renderer's
// Cartesian recurrence, squared bailout comparison and analytic interior shortcuts.
function oracle(plane, point, c, limit) {
  const parameter = plane === "m" ? point : c; let z = plane === "m" ? [0, 0] : [...point];
  const radius = plane === "m" ? 2 : Math.max(2, Math.hypot(...c) + 1);
  for (let n = 0; n <= limit; n++) {
    if (Math.hypot(...z) > radius) return { escaped: true, count: n };
    const modulus = Math.hypot(...z), angle = Math.atan2(z[1], z[0]);
    z = [modulus * modulus * Math.cos(2 * angle) + parameter[0], modulus * modulus * Math.sin(2 * angle) + parameter[1]];
  } return { escaped: false, count: limit };
}

test("escape counts match known critical orbits and safe Julia bailout cases", () => {
  for (const [point, escaped, count] of [[[0, 0], false, 64], [[-1, 0], false, 64], [[-2, 0], false, 64], [[1, 0], true, 3], [[2, 0], true, 2], [[3, 0], true, 1]]) {
    const value = fractalEscape("m", point, [0, 0], 64); assert.equal(value.escaped, escaped); assert.equal(value.count, count);
  }
  for (const point of [[0, 0], [.5, .5], [1, 0]]) assert.equal(fractalEscape("j", point, [0, 0], 128).escaped, false);
  assert.equal(fractalEscape("j", [1.1, 0], [0, 0], 128).count, 3);
  assert.equal(fractalEscape("j", [3, 0], [0, 0], 128).count, 0);
  const c = [-1.75, -1.5], fixed = [2, .5]; assert.ok(Math.hypot(...fixed) > 2); assert.equal(fractalEscape("j", fixed, c, 256).escaped, false); assert.equal(fractalOrbit({ c, z: fixed }).length, 33);
});

test("an independent complex oracle agrees across parameter and starting-point grids", () => {
  const parameters = [[-.8, .156], [-1, 0], [.285, .013], [0, 0], [-1.75, -1.5]];
  for (const plane of ["m", "j"]) for (const c of parameters) for (let y = -6; y <= 6; y++) for (let x = -8; x <= 6; x++) {
    const point = [x / 4 + .013, y / 4 + .007], expected = oracle(plane, point, c, 64), actual = fractalEscape(plane, point, c, 64);
    assert.equal(actual.escaped, expected.escaped); assert.equal(actual.count, expected.count); assert.ok(Number.isFinite(actual.smooth));
    assert.deepEqual(fractalEscape(plane, point, c, 64, false), actual);
  }
});

test("more iterations preserve earlier escapes and colour choices preserve numerical results", () => {
  for (let i = 0; i < 80; i++) {
    const point = [-2 + i * .04, .137], early = fractalEscape("m", point, [0, 0], 64), later = fractalEscape("m", point, [0, 0], 768);
    if (early.escaped) { assert.equal(later.escaped, true); assert.equal(later.count, early.count); assert.equal(later.smooth, early.smooth); }
    const before = structuredClone(later);
    for (let palette = 0; palette < 4; palette++) for (const smooth of [false, true]) assert.ok(fractalColour(later, palette, smooth).every(n => Number.isInteger(n) && n >= 0 && n <= 255));
    assert.deepEqual(later, before);
  }
});

test("pixel/complex transforms invert and anchored zoom retains the selected coordinate", () => {
  for (const view of [initialFractal.m, { x: -.7435, y: .1314, span: .000002 }, { x: 1.2, y: -1.4, span: 5 }]) {
    for (const [x, y] of [[0, 0], [240, 180], [479.5, 359.5], [132.3, 219.7]]) {
      const p = fractalPoint(view, x, y, 480, 360), pixel = fractalPixel(view, p, 480, 360);
      assert.ok(Math.abs(pixel[0] - x) < .0000001); assert.ok(Math.abs(pixel[1] - y) < .0000001);
    }
    const anchor = fractalPoint(view, 301, 123, 480, 360), zoomed = zoomFractal(view, .5, anchor), after = fractalPoint(zoomed, 301, 123, 480, 360);
    assert.ok(Math.abs(anchor[0] - after[0]) < 1e-12); assert.ok(Math.abs(anchor[1] - after[1]) < 1e-12);
  }
  assert.equal(zoomFractal({ x: 0, y: 0, span: .000002 }, .1).span, .000002); assert.equal(zoomFractal({ x: 0, y: 0, span: 6 }, 2).span, 6);
  assert.deepEqual(panFractal(initialFractal.m, 99, -99), { x: 3, y: -3, span: 3.4 });
});

test("row-wise rendering matches complete output and independent sample classifications", () => {
  for (let i = 0; i < 8; i++) for (const plane of ["m", "j"]) {
    const scene = fractalPreset(i), spec = { ...fractalSpec(plane, scene), width: 32, height: 24, iterations: 64 }, full = renderFractal(spec), rows = new Uint8ClampedArray(full.pixels.length); let count = 0;
    for (let y = 0; y < spec.height; y += 5) count += fractalRows(spec, rows, y, 5);
    assert.deepEqual(rows, full.pixels); assert.equal(count, full.unescaped);
    let independentlyUnescaped = 0;
    for (let y = 0; y < 24; y++) for (let x = 0; x < 32; x++) {
      const p = [spec.view.x + ((x + .5) / 32 - .5) * spec.view.span, spec.view.y + (.5 - (y + .5) / 24) * spec.view.span * 24 / 32], value = oracle(plane, p, scene.c, 64);
      if (!value.escaped) independentlyUnescaped++; assert.equal(full.pixels[(y * 32 + x) * 4 + 3], 255);
    }
    assert.equal(full.unescaped, independentlyUnescaped);
  }
});

test("linked-plane keys avoid unnecessary rendering when only a probe or orbit frame changes", () => {
  const changedC = { ...initialFractal, c: [-.4, .6] }, changedStart = { ...initialFractal, z: [.1, .2] }, changedFrame = { ...initialFractal, frame: 9 };
  assert.equal(fractalRenderKey("m", initialFractal), fractalRenderKey("m", changedC)); assert.notEqual(fractalRenderKey("j", initialFractal), fractalRenderKey("j", changedC));
  for (const scene of [changedStart, changedFrame]) for (const plane of ["m", "j"]) assert.equal(fractalRenderKey(plane, initialFractal), fractalRenderKey(plane, scene));
});

test("orbit records obey the recurrence, stop at escape and export the actual steps", () => {
  for (let i = 0; i < 8; i++) {
    const scene = fractalPreset(i), orbit = fractalOrbit(scene); assert.ok(orbit.length <= 33); assert.deepEqual([orbit[0].re, orbit[0].im], scene.z);
    orbit.forEach((p, n) => { assert.equal(p.n, n); assert.ok(Object.values(p).every(v => typeof v === "boolean" || Number.isFinite(v))); assert.equal(p.modulus, Math.hypot(p.re, p.im)); if (n) { const a = orbit[n - 1]; assert.equal(p.re, a.re * a.re - a.im * a.im + scene.c[0]); assert.equal(p.im, 2 * a.re * a.im + scene.c[1]); } if (p.escaped) assert.equal(n, orbit.length - 1); });
    const rows = fractalOrbitCSV(scene).trim().split("\n"); assert.equal(rows.length, orbit.length + 1); rows.slice(1).forEach((row, n) => assert.deepEqual(row.split(",").map(Number), [orbit[n].n, orbit[n].re, orbit[n].im, orbit[n].modulus, +orbit[n].escaped, fractalRadius(scene.c)]));
    const svg = fractalOrbitSVG(scene); assert.match(svg, /<svg/); assert.doesNotMatch(svg, /NaN|Infinity|undefined/);
  }
  const twoCycle = fractalOrbit(fractalPreset(3)); assert.deepEqual(twoCycle.slice(0, 5).map(p => [p.re, p.im]), [[0, 0], [-1, 0], [0, 0], [-1, 0], [0, 0]]);
});

test("versioned scenes enforce coordinate, precision, budget, palette and orbit-frame bounds", () => {
  for (let i = 0; i < 8; i++) assert.deepEqual(decodeFractal(encodeFractal(fractalPreset(i))), fractalPreset(i));
  const scene = { ...initialFractal, m: { x: -.743500000003, y: .131400000007, span: .000002 }, iterations: 768, quality: 2, palette: 3, smooth: false, frame: 20 }; assert.deepEqual(decodeFractal(encodeFractal(scene)), scene);
  const bad = [null, "", "x".repeat(701), encodeFractal(scene) + "x"];
  const mutate = fn => { const v = JSON.parse(encodeFractal(scene)); fn(v); bad.push(JSON.stringify(v)); };
  mutate(v => { v[0] = 2; }); mutate(v => v.push(0)); mutate(v => { v[1][2] = 1e-9; }); mutate(v => { v[2][0] = 4; }); mutate(v => { v[3][0] = 2.01; }); mutate(v => { v[4][1] = -4; }); mutate(v => { v[5] = 1024; }); mutate(v => { v[6] = 3; }); mutate(v => { v[7] = 4; }); mutate(v => { v[8] = true; }); mutate(v => { v[9] = 33; }); mutate(v => { v[4] = [3, 3]; v[9] = 1; });
  for (const raw of bad) assert.equal(decodeFractal(raw), null);
  assert.equal(validFractalScene({ ...initialFractal, c: [NaN, 0] }), false); assert.equal(validFractalSpec({ ...fractalSpec("m", initialFractal), width: 1600, height: 1200 }), false); assert.throws(() => renderFractal({ ...fractalSpec("j", initialFractal), palette: 9 }));
});

test("sample CSV preserves raw finite classifications independently of image quality and palette", () => {
  const scene = { ...initialFractal, iterations: 64 }, csv = fractalSamplesCSV(scene), rows = csv.trim().split("\n"); assert.equal(rows.length, 1537);
  rows.slice(1).forEach(row => { const [plane, x, y, re, im, escaped, count, smooth, limit] = row.split(","), value = oracle(plane, [Number(re), Number(im)], scene.c, Number(limit)); assert.equal(Number(escaped), +value.escaped); assert.equal(Number(count), value.count); assert.ok(Number.isFinite(Number(smooth))); assert.ok(Number(x) < 32 && Number(y) < 24); });
  assert.equal(fractalSamplesCSV({ ...scene, quality: 2, palette: 3, smooth: false }), csv);
});

test("the production export contains eight waypoints, both original notes, discovery and actual data", () => {
  for (const prefix of ["", "zh/"]) {
    const html = readFileSync(`out/${prefix}life/fractal-voyage.html`, "utf8"); assert.match(html, /id="fractal-console"/); assert.match(html, /id="fractal-waypoints"/);
    for (const slug of ["change-the-starting-point", "not-yet-escaped"]) { assert.match(html, new RegExp(`life/notes/${slug}`)); assert.match(readFileSync(`out/${prefix}life/notes/${slug}.html`, "utf8"), /life\/fractal-voyage/); assert.ok(JSON.parse(readFileSync(`out/${prefix}feed.json`, "utf8")).items.some(item => item.url.endsWith(`/life/notes/${slug}`))); }
    for (const path of [prefix ? "out/zh.html" : "out/index.html", `out/${prefix}explore.html`, `out/${prefix}life.html`, `out/${prefix}gaming.html`]) assert.match(readFileSync(path, "utf8"), /id="fractal-voyage-feature"/);
  }
  const api = JSON.parse(readFileSync("out/api/fractal-voyage.json", "utf8")); assert.equal(api.waypoints.length, 8); api.waypoints.forEach((p, i) => { assert.deepEqual(p.scene, fractalPreset(i)); assert.deepEqual(p.orbit, fractalOrbit(fractalPreset(i))); });
});

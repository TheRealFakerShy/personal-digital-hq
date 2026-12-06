import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";
function moduleAt(path, imports = {}) { const exports = {}; new Function("exports", "require", ts.transpileModule(readFileSync(path, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(exports, key => imports[key]); return exports; }
const m = moduleAt("lib/cell-studio.ts"), e = moduleAt("lib/cell-exports.ts", { "./cell-studio": m });
const close = (a, b, tolerance = 1e-5) => assert.ok(Math.abs(a - b) < tolerance, `${a} != ${b}`);
const scene = sites => ({ ...m.initialCells, sites });
function inside(p, polygon) { return polygon.length > 0 && polygon.every((a, i) => { const b = polygon[(i + 1) % polygon.length]; return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) >= -1e-5; }); }
let seed = 73471;
function random() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 32; }
const fields = Array.from({ length: 24 }, (_, i) => ({ ...m.cellPreset(0), mode: i % 2 ? "power" : "nearest", sites: Array.from({ length: 2 + i % 15 }, () => [Math.round(random() * 1000), Math.round(random() * 1000), Math.round(random() * 500)]) }));

test("analytic two-site partitions and weighted bisectors have the correct areas and centroids", () => {
  const s = scene([[250, 500, 350], [750, 500, 0]]), regular = m.solveCells(s); close(regular[0].area, 500000); assert.deepEqual(regular[0].centroid, [250, 500]); close(regular[1].area, 500000);
  const weighted = m.solveCells({ ...s, mode: "power" }); close(weighted[0].area, 622500); close(weighted[0].centroid[0], 311.25); close(weighted[1].area, 377500);
  const stats = m.polygonStats([[0, 0], [300, 0], [0, 600]]); close(stats.area, 90000); close(stats.centroid[0], 100); close(stats.centroid[1], 200);
});
test("independent power-score sampling agrees with all computed regions and the square remains fully partitioned", () => {
  for (const s of [...fields, ...m.cellStudies.map((_, i) => m.cellPreset(i))]) {
    const cells = m.solveCells(s); close(cells.reduce((n, c) => n + c.area, 0), 1e6, 1e-3);
    for (const c of cells) { for (const p of c.polygon) assert.ok(p.every(v => v >= -1e-7 && v <= 1000 + 1e-7)); if (c.centroid) assert.ok(inside(c.centroid, c.polygon)); }
    for (let x = 17; x < 1000; x += 79) for (let y = 23; y < 1000; y += 83) {
      const scores = s.sites.map(([u, v, r], i) => ({ i, score: (x - u) ** 2 + (y - v) ** 2 - (s.mode === "power" ? r ** 2 : 0) })).sort((a, b) => a.score - b.score || a.i - b.i);
      if (scores[1].score - scores[0].score > 1e-4) { const containing = cells.filter(c => inside([x, y], c.polygon)); assert.deepEqual(containing.map(c => c.id), [scores[0].i]); }
    }
  }
});
test("coincident seeds, equal power and hidden cells retain deterministic empty records", () => {
  const s = { ...scene([[250, 500, 0], [250, 500, 0], [750, 500, 0]]), mode: "power" }; const equal = m.solveCells(s); assert.equal(equal[1].area, 0); assert.equal(equal[1].centroid, null); close(equal[0].area, 500000);
  const changed = m.solveCells({ ...s, sites: [[250, 500, 0], [250, 500, 100], [750, 500, 0]] }); assert.equal(changed[0].area, 0); assert.ok(changed[1].area > 500000); assert.ok(m.solveCells(m.cellPreset(3)).some(c => c.area === 0));
});
test("very close fractional seeds partition consistently without subtracting nearly equal squared coordinates", () => {
  for (const sites of [[[500, 500, 0], [500 + 1e-11, 500, 0]], [[0, 0, 0], [1e-320, 0, 0]], [[0, 0, 500], [1e-320, 0, 0]], [[500, 500, 100], [500 + 1e-10, 500, 100 + 1e-11]]]) {
    const cells = m.solveCells({ ...scene(sites), mode: "power" }); close(cells.reduce((a, c) => a + c.area, 0), 1e6, .001); assert.ok(cells.every(c => Number.isFinite(c.area)));
  }
});
test("inset seams use half the requested gap on each edge and can erase a thin tile without changing raw area", () => {
  const s = { ...scene([[250, 500, 0], [750, 500, 0]]), gap: 10 }; const cells = m.solveCells(s); close(cells[0].tileArea, 490 * 990); close(cells[0].area, 500000);
  assert.equal(Math.min(...cells[1].tile.map(p => p[0])) - Math.max(...cells[0].tile.map(p => p[0])), 10);
  const thin = m.solveCells(m.cellPreset(7)); assert.ok(thin.some(c => c.area > 0 && c.tileArea === 0));
});
test("centroid steps use the un-inset regions, keep weights and empty seeds, and produce eight deterministic passes", () => {
  for (const s of [m.cellPreset(0), m.cellPreset(3), m.cellPreset(5)]) {
    const cells = m.solveCells(s), next = m.centreCells(s), noGap = m.centreCells({ ...s, gap: 0 }); assert.deepEqual(next.sites, noGap.sites);
    for (let i = 0; i < s.sites.length; i++) { assert.deepEqual(next.sites[i].slice(0, 2), cells[i].centroid ?? s.sites[i].slice(0, 2)); assert.equal(next.sites[i][2], s.sites[i][2]); }
    const sequence = m.cellSequence(s); assert.equal(sequence.length, 9); assert.deepEqual(sequence, m.cellSequence(s)); for (const frame of sequence) assert.ok(m.validCells(frame));
  }
});
test("paired settings keep fractional centroids and reject unbounded or malformed inputs", () => {
  const session = { scene: m.centreCells(m.cellPreset(0)), reference: m.cellPreset(3) }; assert.deepEqual(m.decodeCells(m.encodeCells(session)), session);
  for (const value of [null, {}, "x".repeat(6001), "[2,[],null]", "[1,[],null]"]) assert.equal(m.decodeCells(value), null);
  for (const patch of [{ sites: [[NaN, 2, 3], [4, 5, 6]] }, { gap: 25 }, { depth: 0 }, { palette: 3 }, { marks: 1 }, { yaw: 90 }, { mode: "random" }, { view: "mesh" }]) assert.equal(m.validCells({ ...m.initialCells, ...patch }), false);
  assert.equal(m.validCells({ ...m.initialCells, sites: Array.from({ length: 17 }, () => [1, 2, 3]) }), false);
});
test("fixed projection inverts rounded points and the orthographic relief preserves one spatial scale", () => {
  for (const p of [[0, 0], [1000, 1000], [237, 819]]) assert.deepEqual(m.cellPosition(...m.cellProject(p)), p);
  const p = m.reliefProject([300, 400, 0], 35), q = m.reliefProject([300, 400, 40], 35); close(p[0], q[0]); close(p[1] - q[1], 40 * .45 * Math.cos(Math.PI / 6));
  for (const yaw of [15, 35, 75]) { const origin = m.reliefProject([0, 0, 0], yaw), axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(p => m.reliefProject(p, yaw).map((v, i) => v - origin[i])), horizontal = axes.map(a => a[0]), vertical = axes.map(a => a[1]); close(Math.hypot(...horizontal), .45); close(Math.hypot(...vertical), .45); close(horizontal.reduce((n, x, i) => n + x * vertical[i], 0), 0); }
});
test("every independently parsed STL solid is closed, consistently oriented and has area-times-height volume", () => {
  for (const s of [...fields.slice(0, 8), ...m.cellStudies.map((_, i) => m.cellPreset(i)), { ...m.cellPreset(0), gap: 0 }]) {
    const text = e.cellSTL(s), solids = [...text.matchAll(/solid cell_([A-P])\n([\s\S]*?)endsolid cell_\1/g)]; assert.equal(solids.length, m.solveCells(s).filter(c => c.tile.length).length);
    for (const solid of solids) { const vertices = [...solid[2].matchAll(/vertex ([^\n]+)/g)].map(v => v[1].trim().split(/\s+/).map(Number)), edges = new Map(), directions = new Map(); let volume = 0;
      assert.equal(vertices.length % 3, 0); for (let i = 0; i < vertices.length; i += 3) { const [a, b, c] = vertices.slice(i, i + 3); const cross = [b[1] * c[2] - b[2] * c[1], b[2] * c[0] - b[0] * c[2], b[0] * c[1] - b[1] * c[0]]; volume += a.reduce((n, v, j) => n + v * cross[j], 0) / 6; for (const [u, v] of [[a, b], [b, c], [c, a]]) { const x = u.join(","), y = v.join(","), key = [x, y].sort().join("|"); edges.set(key, (edges.get(key) ?? 0) + 1); directions.set(key, (directions.get(key) ?? 0) + (x < y ? 1 : -1)); } }
      for (const [edge, count] of edges) { assert.equal(count, 2, edge); assert.equal(directions.get(edge), 0); } const id = solid[1].charCodeAt(0) - 65; close(volume, m.solveCells(s)[id].tileArea * s.depth, .05); assert.ok(volume > 0);
    }
  }
});
test("CSV retains zero-area rows and separate original-region versus physical-tile measurements", () => {
  const s = m.cellPreset(3), ref = m.cellPreset(7), rows = e.cellCSV({ scene: s, reference: ref }).trim().split(/\r?\n/).slice(1).map(row => row.split(",")); assert.equal(rows.length, s.sites.length + ref.sites.length);
  for (const [variant, scene] of [["current", s], ["reference", ref]]) { const list = rows.filter(r => r[0] === variant); m.solveCells(scene).forEach((c, i) => { close(Number(list[i][6]), c.area); close(Number(list[i][10]), c.tileArea); if (!c.centroid) assert.equal(list[i][8], ""); }); }
  assert.ok(rows.some(r => r[6] === "0")); assert.ok(rows.some(r => Number(r[6]) > 0 && r[10] === "0"));
});
test("DXF declares unitless closed contours on separate layers and SVG contains real flat and relief geometry", () => {
  const s = m.cellPreset(0), reference = { ...m.cellPreset(2), view: "relief" }, session = { scene: s, reference }, dxf = e.cellDXF(session), svg = e.cellSVG(session);
  assert.ok(dxf.includes("$INSUNITS\r\n70\r\n0")); const expected = [...m.solveCells(s), ...m.solveCells(reference)].filter(c => c.tile.length).length; assert.equal((dxf.match(/\r\nLWPOLYLINE\r\n/g) ?? []).length, expected); assert.ok(dxf.includes("REFERENCE")); assert.ok(svg.includes('width="1600"')); assert.ok(svg.includes(m.cellPolygonPath(m.solveCells(s)[0].tile))); assert.ok(svg.includes("<polygon")); assert.ok(!svg.includes("NaN"));
});
test("eight original case geometries are bounded and all nonempty pieces lie inside their parent regions", () => {
  assert.equal(m.cellStudies.length, 8); for (let i = 0; i < 8; i++) { const s = m.cellPreset(i); assert.ok(m.validCells(s)); for (const c of m.solveCells(s)) { assert.ok(c.tileArea <= c.area + 1e-5); for (const p of c.tile) assert.ok(inside(p, c.polygon)); } }
});
test("production editions, original notes, same-origin numerical data and local artwork are complete", () => {
  for (const prefix of ["", "zh/"]) { const html = readFileSync(`out/${prefix}life/cell-studio.html`, "utf8"); assert.ok(html.includes("cell-console")); assert.ok(html.includes("/api/cell-studio.json")); assert.ok(html.includes("uneven-seeds.webp")); for (const slug of ["where-the-edge-belongs", "leave-room-between-pieces"]) assert.ok(readFileSync(`out/${prefix}life/notes/${slug}.html`, "utf8").length > 10000); }
  const data = JSON.parse(readFileSync("out/api/cell-studio.json", "utf8")); assert.equal(data.studies.length, 8); for (const study of data.studies) { assert.ok(m.validCells(study.scene)); assert.equal(study.centring.length, 9); close(study.regions.reduce((a, c) => a + c.area, 0), 1e6, .001); assert.ok(readFileSync(`public/images/cell-studio/${study.id}.webp`).length > 1000); }
  const sitemap = readFileSync("out/sitemap.xml", "utf8"); assert.ok(sitemap.includes("/life/cell-studio")); assert.ok(sitemap.includes("/zh/life/cell-studio"));
});

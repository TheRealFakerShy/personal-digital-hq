import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const model = {};
new Function("exports", ts.transpileModule(readFileSync("lib/form-foundry.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(model);
const { makeFormMesh, formPreset, foundryForms, formOBJ, formSTL, encodeFoundry, decodeFoundry, initialFoundryView, projectForm, formWireSVG } = model;
function independentGeometry(vertices, faces) {
  let volume = 0, area = 0; const edges = new Map(), used = new Set();
  for (const [a, b, c] of faces) {
    const p = vertices[a], q = vertices[b], r = vertices[c];
    const u = q.map((n, i) => n - p[i]), v = r.map((n, i) => n - p[i]);
    const normal = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const doubleArea = Math.hypot(...normal); assert.ok(doubleArea > 1e-10, "nondegenerate triangle"); area += doubleArea / 2;
    volume += (p[0] * (q[1] * r[2] - q[2] * r[1]) - p[1] * (q[0] * r[2] - q[2] * r[0]) + p[2] * (q[0] * r[1] - q[1] * r[0])) / 6;
    for (const i of [a, b, c]) { assert.ok(Number.isInteger(i) && i >= 0 && i < vertices.length); used.add(i); }
    for (const [start, end] of [[a, b], [b, c], [c, a]]) { const key = [start, end].sort((a, b) => a - b).join(":"); const entry = edges.get(key) ?? []; entry.push(start < end ? 1 : -1); edges.set(key, entry); }
  }
  assert.equal(used.size, vertices.length);
  edges.forEach(values => { assert.equal(values.length, 2); assert.equal(values[0] + values[1], 0); });
  return { volume, area, edges: edges.size };
}
test("all six surfaces remain closed, oriented and nondegenerate across resolutions and parameter extremes", () => {
  for (let form = 0; form < 6; form++) for (const detail of [0, 1, 2]) for (const extreme of [false, true]) {
    const recipe = { ...formPreset(form, detail), ...(extreme ? { fullness: 150, stretch: 60, ripple: 24 } : {}) }, mesh = makeFormMesh(recipe);
    const oracle = independentGeometry(mesh.vertices, mesh.faces);
    assert.equal(mesh.closed, true); assert.equal(mesh.euler, foundryForms[form].genus ? 0 : 2);
    assert.equal(mesh.euler, mesh.vertices.length - oracle.edges + mesh.faces.length);
    assert.ok(Math.abs(mesh.area - oracle.area) < 1e-9); assert.ok(Math.abs(mesh.volume - oracle.volume) < 1e-9); assert.ok(mesh.volume > 0);
    mesh.vertices.flat().forEach(n => assert.ok(Number.isFinite(n)));
    mesh.normals.forEach(n => assert.ok(Math.abs(Math.hypot(...n) - 1) < 1e-10));
    assert.ok(mesh.vertices.length < 65536);
  }
});
test("sphere and torus estimates converge toward analytic volumes, while stretching preserves the expected scaling", () => {
  for (const form of [0, 1]) {
    const coarse = makeFormMesh({ ...formPreset(form, 0), ripple: 0 }), fine = makeFormMesh({ ...formPreset(form, 2), ripple: 0 });
    const expected = form === 0 ? 2 * Math.PI ** 2 * 1.7 * .52 ** 2 : 4 / 3 * Math.PI * 1.25 ** 3;
    assert.ok(Math.abs(fine.volume - expected) < Math.abs(coarse.volume - expected));
    assert.ok(Math.abs(fine.volume / expected - 1) < .01);
    const stretched = makeFormMesh({ ...formPreset(form, 2), stretch: 180, ripple: 0 });
    assert.ok(Math.abs(stretched.volume / fine.volume - 1.8) < 1e-10);
  }
});
test("OBJ and binary STL independently reconstruct the same complete geometry", () => {
  for (let form = 0; form < 6; form++) {
    const mesh = makeFormMesh(formPreset(form, 0)), obj = formOBJ(mesh), lines = obj.trim().split("\n");
    const vertices = lines.filter(line => line.startsWith("v ")).map(line => line.slice(2).split(" ").map(Number));
    const faces = lines.filter(line => line.startsWith("f ")).map(line => line.slice(2).split(" ").map(value => Number(value.split("//")[0]) - 1));
    assert.equal(lines.filter(line => line.startsWith("vn ")).length, mesh.vertices.length);
    const reconstructed = independentGeometry(vertices, faces); assert.ok(Math.abs(reconstructed.volume - mesh.volume) < .0001);
    assert.doesNotMatch(obj, /NaN|Infinity/);
    const stl = formSTL(mesh), data = new DataView(stl); assert.equal(data.getUint32(80, true), mesh.faces.length); assert.equal(stl.byteLength, 84 + mesh.faces.length * 50);
    mesh.faces.forEach((face, i) => {
      const offset = 84 + i * 50, normal = [0, 1, 2].map(k => data.getFloat32(offset + k * 4, true));
      assert.ok(Math.abs(Math.hypot(...normal) - 1) < 1e-6);
      face.forEach((index, j) => mesh.vertices[index].forEach((n, k) => assert.ok(Math.abs(data.getFloat32(offset + 12 + (j * 3 + k) * 4, true) - n) < 1e-6)));
      assert.equal(data.getUint16(offset + 48, true), 0);
    });
  }
});
test("versioned settings preserve A/B and every view option while rejecting unsupported input", () => {
  const scene = { recipe: formPreset(4, 2), pinned: formPreset(2, 0), view: { ...initialFoundryView, yaw: 359, pitch: -75, zoom: 180, wire: true, ortho: true, slice: true, cut: 55 } };
  const code = encodeFoundry(scene); assert.deepEqual(decodeFoundry(code), scene);
  for (const invalid of [null, "", code + ".x", code.replace(/^1/, "2"), code.replace("4,100,100,0,2", "9,100,100,0,2"), code.replace("359,-75,180", "360,-75,180"), code.replace("359,-75,180", "359,-76,180"), code.replace("359,-75,180", "359,-75,181"), code.replace(",1,1,1,55", ",2,1,1,55"), code.replace("2,100,120,8,0", "2,100,120,7,0")]) assert.equal(decodeFoundry(invalid), null, invalid);
});
test("shared orthographic scale preserves relative model dimensions and SVG is a complete wire projection", () => {
  const mesh = makeFormMesh(formPreset(0, 0)), enlarged = { ...mesh, vertices: mesh.vertices.map(p => p.map(n => n * 2)), bounds: { ...mesh.bounds, center: mesh.bounds.center.map(n => n * 2), radius: mesh.bounds.radius * 2 } };
  const view = { ...initialFoundryView, ortho: true }, a = projectForm(mesh, view, 800, 600, enlarged.bounds.radius), b = projectForm(enlarged, view, 800, 600, enlarged.bounds.radius);
  a.forEach((p, i) => { assert.ok(Math.abs((p[0] - 400) * 2 - (b[i][0] - 400)) < 1e-10); assert.ok(Math.abs((p[1] - 300) * 2 - (b[i][1] - 300)) < 1e-10); });
  const svg = formWireSVG(mesh, view), data = svg.match(/<path d="([^"]+)"/)[1]; assert.equal((data.match(/M/g) ?? []).length, mesh.edges.length); assert.doesNotMatch(svg, /NaN|Infinity/);
});
test("the export includes bilingual workbenches, source reading, discovery and the parameter API", () => {
  for (const prefix of ["", "zh/"]) {
    const html = readFileSync(`out/${prefix}life/form-foundry.html`, "utf8");
    assert.match(html, /id="foundry-console"/); assert.match(html, /id="foundry-forms"/); assert.match(html, /life\/notes\/where-the-seam-meets/);
    assert.match(readFileSync(`out/${prefix}life/notes/where-the-seam-meets.html`, "utf8"), /life\/form-foundry/);
    assert.ok(JSON.parse(readFileSync(`out/${prefix}feed.json`, "utf8")).items.some(note => note.url.endsWith("/life/notes/where-the-seam-meets")));
    for (const route of [prefix ? "out/zh.html" : "out/index.html", `out/${prefix}explore.html`, `out/${prefix}life.html`, `out/${prefix}gaming.html`]) assert.match(readFileSync(route, "utf8"), /id="form-foundry-feature"/);
  }
  const data = JSON.parse(readFileSync("out/api/form-foundry.json", "utf8")); assert.equal(data.forms.length, 6); data.forms.forEach(form => assert.equal(form.statistics.closed, true));
});

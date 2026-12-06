import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";
const m = {};
new Function("exports", ts.transpileModule(readFileSync("lib/route-weaver.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(m);
const { tourPreset, tourStudies, tourLength, nearestTour, improveTour, exactTour, analyseTour, encodeTour, decodeTour, validTour, removeTourPoint, tourCSV, tourReplayCSV, tourSVG, tourProject, tourPosition } = m;
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, `${a} != ${b}`);
const distance = (a, b) => Math.sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2);
const measure = (p, o) => o.reduce((n, v, i) => n + distance(p[v], p[o[(i + 1) % o.length]]), 0);
function brute(points, start = 0) {
  let best = Infinity; const remaining = points.map((_, i) => i).filter(i => i !== start);
  function search(path, rest, length) { if (!rest.length) { best = Math.min(best, length + distance(points[path.at(-1)], points[start])); return; } for (const i of rest) search([...path, i], rest.filter(j => j !== i), length + distance(points[path.at(-1)], points[i])); }
  search([start], remaining, 0); return best;
}
let seed = 61206;
function random() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 32; }
const fields = Array.from({ length: 30 }, (_, i) => Array.from({ length: 3 + i % 6 }, () => [Math.floor(random() * 1001), Math.floor(random() * 1001)]));

test("closed distance counts the final edge, duplicates and zero-length visits", () => {
  const p = [[0, 0], [3, 0], [3, 4]]; near(tourLength(p, [0, 1, 2]), 12);
  const shared = [[0, 0], [0, 0], [3, 4]]; near(tourLength(shared, [0, 1, 2]), 10); assert.deepEqual(nearestTour(shared), [0, 1, 2]);
  assert.deepEqual(nearestTour([[0, 0], [1, 0], [-1, 0]]), [0, 1, 2]);
});
test("Held–Karp agrees with independent exhaustive permutations on thirty deterministic fields", () => {
  for (const points of fields) { const start = points.length - 1, order = exactTour(points, start); assert.equal(order[0], start); assert.equal(new Set(order).size, points.length); near(measure(points, order), brute(points, start)); }
});
test("exact closed minimum is departure-invariant; local tours need not be", () => {
  const points = tourPreset(2).points, values = points.map((_, i) => measure(points, nearestTour(points, i))); assert.ok(Math.max(...values) - Math.min(...values) > 1);
  const exact = points.map((_, i) => measure(points, exactTour(points, i))); for (const value of exact) near(value, exact[0]);
});
test("every accepted 2-opt step is a genuine section reversal and strictly shortens the full route", () => {
  for (const points of [...fields, ...tourStudies.map(s => s.points)]) {
    const nearest = nearestTour(points), { steps, complete } = improveTour(points, nearest); assert.equal(complete, true); assert.deepEqual(steps[0].order, nearest);
    for (let i = 1; i < steps.length; i++) { const prev = steps[i - 1], next = steps[i], [a, b] = next.swap; assert.deepEqual(next.order, [...prev.order.slice(0, a), ...prev.order.slice(a, b + 1).reverse(), ...prev.order.slice(b + 1)]); near(next.length, measure(points, next.order)); near(next.gain, prev.length - next.length); assert.ok(next.gain > 1e-9); assert.equal(next.order[0], nearest[0]); }
    const final = steps.at(-1); for (let i = 1; i < points.length - 1; i++) for (let j = i + 1; j < points.length; j++) { const changed = [...final.order.slice(0, i), ...final.order.slice(i, j + 1).reverse(), ...final.order.slice(j + 1)]; assert.ok(measure(points, changed) >= final.length - 1e-7); }
  }
});
test("eight real studies keep unique visits and respect the exact-solver limit", () => {
  assert.equal(tourStudies.length, 8);
  for (let i = 0; i < 8; i++) { const scene = tourPreset(i), a = analyseTour(scene); assert.ok(validTour(scene)); for (const method of m.tourMethods) { const o = a[method]; if (!o) { assert.equal(method, "exact"); assert.ok(scene.points.length > 12); continue; } assert.equal(o[0], scene.order[0]); assert.deepEqual([...o].sort((a, b) => a - b), scene.points.map((_, j) => j)); if (a.exact) assert.ok(measure(scene.points, o) >= measure(scene.points, a.exact) - 1e-7); } }
  assert.equal(exactTour(tourPreset(6).points), null); assert.ok(exactTour(tourPreset(5).points));
});
test("strict paired settings reject invalid permutations, coordinates, methods, versions and oversized payloads", () => {
  const session = { scene: tourPreset(0), reference: { ...tourPreset(6), method: "manual" } }; assert.deepEqual(decodeTour(encodeTour(session)), session);
  for (const scene of [{ ...session.scene, order: [0, 0, 2, 3, 4, 5, 6, 7] }, { ...session.scene, points: [[1.5, 2], ...session.scene.points.slice(1)] }, { ...session.scene, palette: 4 }, { ...session.scene, method: "unknown" }, { ...tourPreset(6), method: "exact" }]) { assert.equal(validTour(scene), false); assert.equal(decodeTour(encodeTour({ scene, reference: null })), null); }
  for (const value of [null, 2, "x".repeat(1801), "[2,[],null]", "[1,[],null]", '[1,[[[1,2],[3,4],[5,6]],[0,1,2],1,0],{}]']) assert.equal(decodeTour(value), null);
});
test("deleting a point remaps identities without losing departure or the visit permutation", () => {
  const s = { ...tourPreset(0), order: [4, 2, 0, 1, 3, 5, 6, 7] }, result = removeTourPoint(s, 2); assert.ok(validTour(result)); assert.equal(result.order[0], 3); assert.deepEqual(result.points[3], s.points[4]); assert.equal(result.points.length, 7);
  const minimal = { ...s, points: s.points.slice(0, 3), order: [0, 1, 2] }; assert.equal(removeTourPoint(minimal, 0), minimal);
});
test("shared drawing projection inverts and clamps, with positive world Y upward", () => {
  for (const p of [[0, 0], [1000, 1000], [151, 793], [500, 500]]) assert.deepEqual(tourPosition(...tourProject(p)), p);
  assert.ok(tourProject([0, 1000])[1] < tourProject([0, 0])[1]); assert.deepEqual(tourPosition(-1000, 9999), [0, 0]);
});
test("CSV contains actual current and reference method legs, zero visits and final returns", () => {
  const session = { scene: tourPreset(7), reference: tourPreset(6) }, rows = tourCSV(session).trim().split(/\r?\n/).slice(1).map(row => row.split(","));
  for (const [variant, scene] of [["current", session.scene], ["reference", session.reference]]) for (const method of m.tourMethods) {
    const group = rows.filter(r => r[0] === variant && r[1] === method), order = analyseTour(scene)[method]; assert.equal(group.length, order ? scene.points.length : 0); if (!order) continue;
    group.forEach((r, i) => { assert.equal(r[3], m.tourLetter(order[i])); assert.equal(r[4], m.tourLetter(order[(i + 1) % order.length])); near(Number(r[9]), distance(scene.points[order[i]], scene.points[order[(i + 1) % order.length]])); }); near(Number(group.at(-1)[10]), measure(scene.points, order));
  }
  assert.ok(rows.some(r => r[9] === "0"));
});
test("replay CSV preserves the sequence and static SVG contains the actual selected order and pinned path", () => {
  const s = tourPreset(0), a = analyseTour(s), csv = tourReplayCSV(s).trim().split(/\r?\n/), svg = tourSVG({ scene: s, reference: { ...s, method: "manual" } }, a.steps[0].order); assert.equal(csv.length, a.steps.length + 1);
  for (let i = 0; i < a.steps.length; i++) { const row = csv[i + 1].split(","); near(Number(row[2]), a.steps[i].length); assert.equal(row[1], a.steps[i].order.map(m.tourLetter).join("-")); }
  assert.ok(svg.includes(m.tourPathData(s.points, a.steps[0].order))); assert.ok(svg.includes(m.tourPathData(s.points, s.order))); assert.ok(svg.includes('stroke-dasharray="8 6"')); assert.equal((svg.match(/<circle /g) ?? []).length, 8); assert.ok(!svg.includes("http://") || svg.includes('xmlns="http://www.w3.org/2000/svg"')); assert.ok(!svg.includes("<script"));
});
test("production bilingual pages, notes, original art and same-origin numerical dataset are complete", () => {
  for (const prefix of ["", "zh/"]) { const page = readFileSync(`out/${prefix}life/route-weaver.html`, "utf8"); assert.ok(page.includes("tour-console")); assert.ok(page.includes("crossed-postcard.webp")); assert.ok(page.includes("/api/route-weaver.json")); for (const slug of ["the-way-back-counts", "one-exchange-at-a-time"]) assert.ok(readFileSync(`out/${prefix}life/notes/${slug}.html`, "utf8").length > 10000); }
  const data = JSON.parse(readFileSync("out/api/route-weaver.json", "utf8")); assert.equal(data.studies.length, 8); for (const study of data.studies) { assert.ok(validTour(study.scene)); for (const row of study.routes) if (row.order) near(row.length, measure(study.scene.points, row.order)); assert.ok(readFileSync(`public/images/route-weaver/${study.id}.webp`).length > 1000); }
  const sitemap = readFileSync("out/sitemap.xml", "utf8"); for (const prefix of ["", "/zh"]) assert.ok(sitemap.includes(prefix + m.routePath));
});

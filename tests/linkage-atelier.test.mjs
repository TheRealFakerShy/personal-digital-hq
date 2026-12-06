import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";
function moduleAt(path, imports = {}) { const exports = {}; new Function("exports", "require", ts.transpileModule(readFileSync(path, "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(exports, key => { if (!(key in imports)) throw new Error(key); return imports[key]; }); return exports; }
const m = moduleAt("lib/linkage-atelier.ts"), { linkageDXF } = moduleAt("lib/linkage-dxf.ts", { "./linkage-atelier": m });
const { initialLinkage, linkagePreset, linkageStudies, solveLinkage, linkageDomain, linkageDrive, advanceLinkage, sampleLinkage, linkageSegments, linkageView, linkageProject, linkageAngleAt, linkageTracePath, linkageCSV, linkageSVG, validLinkage, encodeLinkage, decodeLinkage } = m;
const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const close = (a, b, tolerance = 1e-6) => assert.ok(Math.abs(a - b) <= tolerance, `${a} vs ${b}`);
function oracle(s, degrees) {
  const rad = degrees * Math.PI / 180, A = [s.a * Math.cos(rad), s.a * Math.sin(rad)], D = [s.g, 0], e = distance(A, D);
  if (e < 1e-9) return { status: s.b === s.c ? "coincident" : "separate", A, B: null, P: null };
  if (e > s.b + s.c + 1e-8 || e < Math.abs(s.b - s.c) - 1e-8) return { status: "separate", A, B: null, P: null };
  const heading = Math.atan2(D[1] - A[1], D[0] - A[0]), offset = Math.acos(Math.max(-1, Math.min(1, (s.b ** 2 + e ** 2 - s.c ** 2) / (2 * s.b * e)))), angle = heading + s.branch * offset, B = [A[0] + s.b * Math.cos(angle), A[1] + s.b * Math.sin(angle)], P = [A[0] + s.b * (s.u / 100 * Math.cos(angle) - s.v / 100 * Math.sin(angle)), A[1] + s.b * (s.u / 100 * Math.sin(angle) + s.v / 100 * Math.cos(angle))];
  return { status: "closed", A, B, P };
}
let seed = 146921;
function random() { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 2 ** 32; }
const generated = Array.from({ length: 120 }, () => ({ ...initialLinkage, g: 20 + Math.floor(random() * 181), a: 10 + Math.floor(random() * 191), b: 10 + Math.floor(random() * 191), c: 10 + Math.floor(random() * 191), u: Math.floor(random() * 151), v: Math.floor(random() * 201) - 100 }));
const scenes = [...linkageStudies.map((_, i) => linkagePreset(i)), ...generated];

test("known intersections, tangent-only geometry and coincident circles retain their distinct meanings", () => {
  const s = { ...initialLinkage, g: 100, a: 50, b: 50, c: 50, u: 50, v: 0, angle: 0 }, p = solveLinkage(s); assert.equal(p.status, "closed"); close(p.B[0], 75); close(p.B[1], Math.sqrt(1875)); close(p.P[0], 62.5); close(p.transmission, 60);
  const mirrored = solveLinkage({ ...s, branch: -1 }); close(mirrored.B[1], -p.B[1]);
  const tangent = { ...s, a: 10, b: 50, c: 40 }; assert.equal(solveLinkage(tangent).status, "closed"); assert.equal(solveLinkage(tangent).tangent, true); assert.equal(linkageDrive(tangent), null);
  assert.equal(solveLinkage(linkagePreset(6)).status, "separate"); assert.equal(solveLinkage(linkagePreset(7)).status, "coincident"); assert.equal(solveLinkage(linkagePreset(7)).P, null); assert.equal(solveLinkage({ ...linkagePreset(7), angle: 10 }).status, "closed");
});

test("an independent law-of-cosines construction agrees across both assembly sides and a broad geometry grid", () => {
  for (const s of scenes) for (const branch of [1, -1]) for (let angle = 0; angle < 360; angle += 7.5) { const expected = oracle({ ...s, branch }, angle), actual = solveLinkage({ ...s, branch }, angle); assert.equal(actual.status, expected.status); if (actual.B) { assert.ok(distance(actual.B, expected.B) < 1e-5); assert.ok(distance(actual.P, expected.P) < 2e-5); assert.ok(actual.residual < 1e-7); } }
});

test("closed poses preserve all three lengths, pen coordinates and the selected side of A→D", () => {
  for (const s of scenes) for (let angle = 1; angle < 360; angle += 13) { const p = solveLinkage(s, angle); if (!p.B) continue; close(distance([0, 0], p.A), s.a); close(distance(p.A, p.B), s.b); close(distance(p.D, p.B), s.c); close(distance(p.A, p.P), s.b * Math.hypot(s.u / 100, s.v / 100)); close(distance(p.B, p.P), s.b * Math.hypot(s.u / 100 - 1, s.v / 100)); const side = (p.D[0] - p.A[0]) * (p.B[1] - p.A[1]) - (p.D[1] - p.A[1]) * (p.B[0] - p.A[0]); assert.ok(side * s.branch >= -1e-7); assert.ok(p.transmission >= 0 && p.transmission <= 90); }
});

test("analytical angle bands match independent triangle feasibility, including wrapped and disconnected ranges", () => {
  for (const s of scenes) { const d = linkageDomain(s); for (let angle = 0; angle < 360; angle += .5) { const included = d.bands.some(([lo, hi]) => [angle, angle - 360, angle + 360].some(v => v >= lo - 1e-8 && v <= hi + 1e-8)) && !(d.coincident && angle === 0); assert.equal(included, oracle(s, angle).status === "closed", JSON.stringify([s, angle, d])); } }
  assert.equal(linkageDomain(initialLinkage).full, true); assert.equal(linkageDomain(linkagePreset(2)).bands.length, 2); assert.equal(linkageDomain(linkagePreset(6)).bands.length, 0); assert.equal(linkageDomain(linkagePreset(7)).bands.length, 2);
});

test("driving stays in one connected reachable range and reverses without crossing its gap", () => {
  const full = advanceLinkage(initialLinkage, 350, 1, 1); close(full.angle, 35); assert.equal(full.direction, 1);
  for (const s of [linkagePreset(2), linkagePreset(5), { ...initialLinkage, g: 110, a: 85, b: 55, c: 65, angle: 0 }, { ...linkagePreset(7), angle: 20 }]) { let angle = s.angle, direction = 1; const origin = linkageDrive(s); for (let i = 0; i < 1000; i++) { const next = advanceLinkage(s, angle, direction, .047); angle = next.angle; direction = next.direction; assert.equal(solveLinkage(s, angle).status, "closed"); assert.equal(solveLinkage(s, m.normalLinkageAngle(Math.round(angle * 10) / 10)).status, "closed"); const unwrapped = [angle, angle - 360, angle + 360].find(v => v >= origin.band[0] - 1e-6 && v <= origin.band[1] + 1e-6); assert.notEqual(unwrapped, undefined); } const long = advanceLinkage(s, s.angle, 1, 1000); assert.equal(solveLinkage(s, long.angle).status, "closed"); }
});

test("bounded codecs preserve both versions while rejecting malformed lengths, flags, branches and coordinates", () => {
  for (let i = 0; i < 8; i++) { const session = { scene: linkagePreset(i), reference: i % 2 ? initialLinkage : null }; assert.ok(validLinkage(session.scene)); assert.deepEqual(decodeLinkage(encodeLinkage(session)), session); }
  for (const patch of [{ g: 19 }, { a: 9 }, { b: 201 }, { c: 0 }, { u: 151 }, { v: -101 }, { angle: 360 }, { angle: NaN }, { branch: 0 }, { speed: 9 }, { palette: 4 }, { trace: 1 }, { construction: "true" }]) assert.equal(validLinkage({ ...initialLinkage, ...patch }), false);
  for (const raw of [null, "x".repeat(601), "[]", "{}", '[1,[],null]', encodeLinkage({ scene: initialLinkage, reference: null }).replace("[1,[", "[2,[")]) assert.equal(decodeLinkage(raw), null);
});

test("shared projection remains stable as the input moves and inverts screen points to the correct driving angle", () => {
  const s = initialLinkage, reference = linkagePreset(1), view = linkageView([s, reference]); assert.deepEqual(linkageView([{ ...s, angle: 180 }, reference]), view);
  for (let angle = 0; angle < 360; angle += 17) { const A = solveLinkage(s, angle).A, pixel = linkageProject(A, view); close(linkageAngleAt(pixel, view), angle); }
  for (const scene of [s, reference]) for (const { pose } of sampleLinkage(scene)) if (pose.P) { const [x, y] = linkageProject(pose.P, view); assert.ok(x >= 65 && x <= 735); assert.ok(y >= 60 && y <= 540); }
});

test("trace sampling inserts analytical endpoints and never connects through a missing or ambiguous position", () => {
  const s = linkagePreset(2), samples = sampleLinkage(s), segments = linkageSegments(samples); assert.equal(segments.length, 2); const d = linkageDomain(s); for (const band of d.bands) for (const endpoint of band) assert.ok(samples.some(p => Math.abs(p.angle - endpoint) < 1e-7)); assert.equal((linkageTracePath(s, linkageView([s])).match(/M/g) ?? []).length, 2); assert.equal(linkageSegments(sampleLinkage(linkagePreset(6))).length, 0); assert.equal(linkageSegments(sampleLinkage(linkagePreset(7))).length, 2); assert.ok(sampleLinkage(initialLinkage).length >= 721);
});

test("CSV records raw world coordinates for both versions and leaves nonexistent joints empty", () => {
  const session = { scene: linkagePreset(2), reference: linkagePreset(6) }, rows = linkageCSV(session).trim().split("\n"); assert.equal(rows.length, sampleLinkage(session.scene).length + sampleLinkage(session.reference).length + 1); for (const row of rows.slice(1)) { const cells = row.split(","), s = cells[0] === "current" ? session.scene : session.reference, expected = oracle(s, Number(cells[1])); assert.equal(cells[2], expected.status); if (expected.B) { close(Number(cells[5]), expected.B[0], 1e-5); close(Number(cells[8]), expected.P[1], 2e-5); } else assert.deepEqual(cells.slice(5, 11), ["", "", "", "", "", ""]); assert.equal(cells[11], "unitless"); }
});

function dxfEntities(text) { const lines = text.trim().split("\n"); assert.equal(lines.length % 2, 0); const pairs = Array.from({ length: lines.length / 2 }, (_, i) => [Number(lines[i * 2]), lines[i * 2 + 1]]); assert.deepEqual(pairs.at(-1), [0, "EOF"]); const start = pairs.findIndex(([code, value]) => code === 2 && value === "ENTITIES"), entities = []; let current; for (const pair of pairs.slice(start + 1)) { if (pair[0] === 0) { if (current) entities.push(current); if (pair[1] === "ENDSEC") break; current = { type: pair[1], pairs: [] }; } else current?.pairs.push(pair); } return { pairs, entities }; }
const field = (entity, code) => entity.pairs.find(p => p[0] === code)?.[1];
test("DXF independently parses into real unitless lines, circle joints and disconnected trace polylines", () => {
  const s = linkagePreset(2), { pairs, entities } = dxfEntities(linkageDXF({ scene: s, reference: initialLinkage })); assert.ok(pairs.some(([code, value]) => code === 9 && value === "$INSUNITS")); const current = entities.filter(e => e.type === "LINE" && field(e, 8) === "CURRENT"); assert.equal(current.length, 6); const p = oracle(s, s.angle); close(Number(field(current[0], 11)), s.g); close(Number(field(current[1], 21)), p.A[1]); close(Number(field(current[2], 11)), p.B[0], 1e-5); assert.equal(entities.filter(e => e.type === "LWPOLYLINE" && field(e, 8) === "TRACE").length, 2); for (const entity of entities.filter(e => e.type === "LWPOLYLINE")) { const count = Number(field(entity, 90)); assert.equal(entity.pairs.filter(p => p[0] === 10).length, count); assert.equal(entity.pairs.filter(p => p[0] === 20).length, count); assert.equal(field(entity, 70), "0"); }
  const missing = dxfEntities(linkageDXF({ scene: linkagePreset(6), reference: null })).entities; assert.equal(missing.filter(e => e.type === "LINE").length, 2); assert.equal(missing.filter(e => e.type === "LWPOLYLINE").length, 0);
});

test("still and motion SVG retain actual geometry, a finite sampled pass and a final visible frame", () => {
  for (const s of [initialLinkage, linkagePreset(2)]) { const session = { scene: s, reference: linkagePreset(4) }, svg = linkageSVG(session), motion = linkageSVG(session, true); assert.ok(svg.includes('viewBox="0 0 800 720"')); assert.ok(svg.includes('stroke-dasharray="6 5"')); assert.ok(!svg.includes("<set")); assert.equal((motion.match(/<set /g) ?? []).length, 97); assert.ok(motion.includes('dur="indefinite"')); assert.ok(motion.includes("prefers-reduced-motion:reduce")); assert.ok(!/NaN|Infinity/.test(motion)); const frames = [...motion.matchAll(/<g visibility="hidden">([\s\S]*?)<set /g)]; const view = linkageView([s, session.reference]); for (const frame of frames) { const lines = [...frame[1].matchAll(/<line x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)"/g)].map(m => m.slice(1).map(Number)); close(Math.hypot(lines[1][2] - lines[1][0], lines[1][3] - lines[1][1]) / view.scale, s.a); close(Math.hypot(lines[2][2] - lines[2][0], lines[2][3] - lines[2][1]) / view.scale, s.b); close(Math.hypot(lines[3][2] - lines[3][0], lines[3][3] - lines[3][1]) / view.scale, s.c); } }
  assert.ok(!linkageSVG({ scene: linkagePreset(6), reference: null }, true).includes("<set"));
});

test("production exports eight mechanisms, both original notes, discovery and actual same-origin probes", () => {
  for (const prefix of ["", "zh/"]) { const html = readFileSync(`out/${prefix}life/linkage-atelier.html`, "utf8"); assert.ok(html.includes('id="linkage-console"')); for (let i = 0; i < 8; i++) assert.ok(html.includes(`?study=${i}`)); for (const slug of ["keep-the-lengths", "the-gap-in-the-path"]) { assert.ok(readFileSync(`out/${prefix}life/notes/${slug}.html`, "utf8").includes("linkage-atelier")); assert.ok(readFileSync(`out/${prefix}feed.json`, "utf8").includes(slug)); } }
  const api = JSON.parse(readFileSync("out/api/linkage-atelier.json", "utf8")); assert.equal(api.studies.length, 8); api.studies.forEach((p, i) => { assert.deepEqual(p.scene, linkagePreset(i)); assert.equal(p.probes.length, 24); p.probes.forEach(at => assert.deepEqual(at.pose, solveLinkage(p.scene, at.angle))); }); for (const file of ["out/index.html", "out/zh.html", "out/explore.html", "out/zh/explore.html", "out/life.html", "out/zh/life.html", "out/gaming.html", "out/zh/gaming.html", "out/sitemap.xml"]) assert.ok(readFileSync(file, "utf8").includes("linkage-atelier"), file);
});

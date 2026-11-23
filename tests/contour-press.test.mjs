import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

async function load(file, imports = {}) {
  const source = await readFile(file, "utf8");
  const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
  const exports = {};
  new Function("exports", "require", outputText)(exports, name => imports[name]);
  return exports;
}

const data = await load("lib/contour-studies.ts");
const model = await load("lib/contour-terrain.ts", { "./contour-studies": data });
const { buildField, buildDrawing, traceContour, surveyPoint, landCover, readContour, contourQuery, contourDocument, readContourDocument } = model;

test("the six fields reproduce from their recipes, and valid contour endpoints remain on the selected elevation", () => {
  assert.equal(data.terrainStudies.length, 6);
  for (const study of data.terrainStudies) {
    const field = buildField(study, study.seed, 100);
    assert.deepEqual(buildField(study, study.seed, 100), field);
    assert.notDeepEqual(buildField(study, study.seed + 1, 100).values, field.values);
    const drawing = buildDrawing(field, study.water, study.spacing, true);
    assert.ok(drawing.contours.length >= 4);
    assert.ok(drawing.alternate.cover.land <= drawing.cover.land);
    for (const line of [drawing.shore, ...drawing.contours, drawing.alternate.shore]) {
      assert.ok(line.segments.length);
      for (const segment of line.segments) for (const [x, y] of segment) {
        assert.ok(x >= 0 && x <= 1 && y >= 0 && y <= 1);
        assert.ok(Math.abs(model.elevationAt(field, x, y) - line.elevation) < 1e-3);
      }
    }
  }
});

test("the coastal case splits when water rises 25 metres and land area falls monotonically", () => {
  const study = data.terrainStudies[0];
  const field = buildField(study, study.seed, 100);
  const result = buildDrawing(field, study.water, study.spacing, true);
  assert.equal(result.cover.masses, 1);
  assert.equal(result.alternate.cover.masses, 2);
  assert.ok(result.cover.land > result.alternate.cover.land);
  let last = 1;
  for (let water = -130; water <= 260; water += 10) {
    const cover = landCover(field, water).land;
    assert.ok(cover <= last);
    last = cover;
  }
});

test("a planar slope has a predictable angle and both saddle pairings remain deterministic", () => {
  const slope = { width: 2, height: 2, values: new Float32Array([0, 500, 0, 500]), lowest: 0, highest: 500 };
  const spot = surveyPoint(slope, .5, .5);
  assert.equal(spot.altitude, 250);
  assert.ok(Math.abs(spot.slope - Math.atan(.1) * 180 / Math.PI) < 1e-8);
  const strongerRidge = { ...slope, values: new Float32Array([3, -1, -1, 3]) };
  const strongerBasin = { ...slope, values: new Float32Array([1, -3, -3, 1]) };
  assert.deepEqual(traceContour(strongerRidge, 0).segments[0], [[.75, 0], [1, .25]]);
  assert.deepEqual(traceContour(strongerBasin, 0).segments[0], [[.25, 0], [0, .25]]);
});

test("editable JSON and URLs round-trip, rejecting invalid recipes and bounding query settings", () => {
  const recipe = readContour("?study=red-basin&seed=77&water=100&relief=60&spacing=20&ink=cobalt&comparison=1");
  assert.deepEqual(readContour(contourQuery(recipe)), recipe);
  assert.deepEqual(readContourDocument(JSON.stringify(contourDocument(recipe))), recipe);
  for (const invalid of [{ seed: 0 }, { version: 2 }, { relief: 182 }, { ink: "constructor" }, { comparison: "1" }]) {
    assert.equal(readContourDocument(JSON.stringify({ ...contourDocument(recipe), ...invalid })), null);
  }
  const bounded = readContour("?seed=9999&water=-999&spacing=0&ink=__proto__");
  assert.equal(bounded.seed, 999);
  assert.equal(bounded.water, -130);
  assert.equal(bounded.spacing, data.terrainStudies[0].spacing);
  assert.equal(bounded.ink, data.terrainStudies[0].ink);
});

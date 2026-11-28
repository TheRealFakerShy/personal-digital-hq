import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const source = await readFile("lib/district.ts", "utf8");
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
const model = {};
new Function("exports", outputText)(model);
const { districts, checkBrief, findRoute, editTile, costs, validGrid, stressTest, defaultDistrict, districtCode, readDistrict } = model;

const solutions = [
  [[8,"r"], [9,"r"], [11,"r"], [0,"g"]],
  [[16,"s"], [17,"s"], [18,"s"], [0,"g"]],
  [[15,"r"], [10,"s"], [12,"s"], [16,"p"], [25,"r"], [0,"g"], [1,"g"]],
];
function example(study, index) {
  return solutions[index].reduce((grid, [cell, brush]) => editTile(study, grid, cell, brush), study.grid);
}

test("weather closes the low crossing and the mobility toggle removes the campus stairs", () => {
  const [station, campus] = districts;
  const standard = { destination: "b", condition: "dry", strategy: "direct", stepFree: false };
  const outside = findRoute(station.grid, standard);
  assert.equal(outside.time, 14);
  assert.ok(outside.path.includes(9));
  assert.equal(findRoute(station.grid, { ...standard, condition: "rain" }).time, null);
  assert.equal(findRoute(campus.grid, standard).time, 13);
  assert.equal(findRoute(campus.grid, { ...standard, stepFree: true }).time, null);
});

test("all briefs have affordable solutions and the editorial examples retain exact outputs", () => {
  for (const [index, study] of districts.entries()) {
    const original = checkBrief(study, study.grid);
    assert.equal(original.pass, false);
    const grid = example(study, index);
    assert.ok(validGrid(study, grid));
    const outcome = checkBrief(study, grid);
    assert.equal(outcome.pass, true);
    assert.equal(outcome.spent, [14, 11, 20][index]);
    assert.ok(outcome.legs.every(leg => leg.route.time <= leg.maxSteps && leg.route.exposure <= leg.maxExposure));
    const report = stressTest(grid, "shelter");
    assert.equal(report.length, 12);
    assert.equal(new Set(report.map(entry => JSON.stringify(entry.trip))).size, 12);
    for (const { trip, route } of report) {
      assert.ok(route.path.every(tile => !trip.stepFree || grid[tile] !== "t"));
      assert.ok(route.path.every(tile => trip.condition !== "rain" || grid[tile] !== "f"));
    }
  }
  const result = (index) => checkBrief(districts[index], example(districts[index], index)).legs.map(leg => [leg.route.time, leg.route.exposure]);
  assert.deepEqual(result(0), [[14,3], [20,6]]);
  assert.deepEqual(result(1), [[14,3], [16,4]]);
});

test("a shared setup preserves both maps and rejects edits to landmarks or unknown terrain", () => {
  for (const [i, study] of districts.entries()) {
    const setup = { ...defaultDistrict(study), grid: example(study, i) };
    assert.deepEqual(readDistrict(districtCode(setup)), setup);
    assert.equal(editTile(study, setup.grid, study.grid.indexOf("a"), "p"), setup.grid);
    const [index] = solutions[i][0];
    const restored = editTile(study, setup.grid, index, "restore");
    assert.equal(restored[index], study.grid[index]);
    assert.ok(costs(study, restored).spent < costs(study, setup.grid).spent);
    const invalid = { ...setup, grid: setup.grid.replace("a", "r") };
    assert.equal(readDistrict(districtCode(invalid)), undefined);
    assert.equal(readDistrict(districtCode({ ...setup, reference: "z" + setup.reference.slice(1) })), undefined);
  }
});

test("the bilingual static export links the workshop, articles and identical public datasets", async () => {
  const pages = ["explore/district", "life/notes/the-rain-route-to-the-market", "life/notes/who-gets-to-take-the-shortcut"];
  for (const prefix of ["", "zh/"]) {
    const [workshop, ...notes] = await Promise.all(pages.map(path => readFile(`out/${prefix}${path}.html`, "utf8")));
    assert.match(workshop, /id="district-desk"/);
    assert.match(workshop, /href="\/api\/district.json"/);
    assert.match(workshop, /href="\/.*work#project-greenway"/);
    assert.ok(notes.every((note, index) => note.includes(`href="/${prefix}explore/district?example=${districts[index].id}#district-desk"`)));
  }
  const api = JSON.parse(await readFile("out/api/district.json", "utf8"));
  assert.deepEqual(api.districts, districts);
  assert.equal(api.illustrative, true);
});

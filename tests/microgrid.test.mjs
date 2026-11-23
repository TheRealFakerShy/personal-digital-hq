import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

async function load(file, imports = {}) {
  const source = await readFile(file, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  new Function("exports", "require", outputText)(exports, name => imports[name]);
  return exports;
}

const data = await load("lib/microgrid-studies.ts");
const { battery, balancedCarbonCentsPerKg, gridStudies } = data;
const { gridQuery, objectives, optimizeGrid, readGridPlan, scaleIntervals, simulateGrid } =
  await load("lib/microgrid.ts", { "./microgrid-studies": data });

test("every study accounts for demand, solar, imports, inventory and conversion loss", () => {
  assert.equal(gridStudies.length, 6);
  for (const study of gridStudies) {
    assert.equal(study.intervals.length, 12);
    const plan = readGridPlan("?study=" + study.id + "&capacity=54&solar=125");
    for (const objective of objectives) {
      const result = optimizeGrid(study, plan, objective);
      const intervals = scaleIntervals(study, plan.solarScale);
      let inventory = battery.initial;
      result.rows.forEach((row, index) => {
        const spec = intervals[index];
        const imported = row.gridLoad + row.gridCharge;
        assert.equal(row.directSolar + row.gridLoad + row.discharge + row.missing, spec.demand);
        assert.equal(row.directSolar + row.solarCharge + row.curtailment, spec.solar);
        assert.equal(row.solarCharge + row.gridCharge, row.charge);
        assert.equal(inventory + row.charge - row.discharge - row.loss, row.stored);
        assert.ok(row.stored >= 0 && row.stored <= plan.capacity);
        assert.ok(imported <= spec.importCap);
        assert.equal(row.cost, imported * spec.priceCents);
        assert.equal(row.carbon, imported * spec.carbonGrams);
        inventory = row.stored;
      });
      assert.equal(result.reserveGap, 0);
      assert.deepEqual(simulateGrid(study, plan, result.actions), result);
    }
  }
});

test("the optimiser protects an outage, respects a hard feeder limit and separates cost from emissions", () => {
  const storm = readGridPlan("?study=storm-outage");
  assert.equal(simulateGrid(storm.study, storm, []).missing, 25);
  const sheltered = optimizeGrid(storm.study, storm, "cost");
  assert.equal(sheltered.missing, 0);
  assert.equal(sheltered.rows[8].discharge + sheltered.rows[9].discharge, 25);
  assert.equal(sheltered.stored, 18);
  const feeder = readGridPlan("?study=feeder-limit&capacity=72");
  assert.equal(optimizeGrid(feeder.study, feeder, "carbon").missing, 5);
  const crossing = readGridPlan("?study=carbon-crossing");
  const cheap = optimizeGrid(crossing.study, crossing, "cost");
  const clean = optimizeGrid(crossing.study, crossing, "carbon");
  assert.ok(cheap.cost < clean.cost && clean.carbon < cheap.carbon);
});

test("two-interval solutions match exhaustive enumeration for all objectives", () => {
  const base = readGridPlan("?study=storm-outage&capacity=18");
  const sunny = {
    ...base.study,
    intervals: [
      { demand: 16, solar: 6, importCap: 19, priceCents: 17, carbonGrams: 570 },
      { demand: 24, solar: 10, importCap: 9, priceCents: 52, carbonGrams: 140 },
    ],
  };
  const candidates = [];
  for (let first = -battery.maxDischarge; first <= battery.maxCharge; first++) {
    for (let last = -battery.maxDischarge; last <= battery.maxCharge; last++) {
      candidates.push(simulateGrid(sunny, base, [first, last]));
    }
  }
  const score = (result, objective) => objective === "cost" ? result.cost : objective === "carbon" ? result.carbon :
    result.cost * 1000 + result.carbon * balancedCarbonCentsPerKg;
  for (const objective of objectives) {
    const best = candidates.toSorted((a, b) => a.missing - b.missing || a.reserveGap - b.reserveGap || score(a, objective) - score(b, objective))[0];
    const actual = optimizeGrid(sunny, base, objective);
    assert.deepEqual([actual.missing, actual.reserveGap, score(actual, objective)], [best.missing, best.reserveGap, score(best, objective)]);
  }
});

test("shared manual plans round-trip and cap unsupported capacity and actions", () => {
  const plan = readGridPlan("?study=double-outage&mode=manual&capacity=72&solar=150&reserve=off&actions=20,0,-13");
  assert.deepEqual(readGridPlan(gridQuery(plan)), plan);
  const invalid = readGridPlan("?study=unknown&mode=unknown&capacity=0&solar=0&actions=-99,24,invalid");
  assert.equal(invalid.capacity, 36);
  assert.deepEqual(invalid.actions.slice(0, 4), [-16, 20, 0, 0]);
});

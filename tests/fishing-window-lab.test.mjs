import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

async function load(name, dependencies = {}) {
  const source = await readFile(`lib/${name}.ts`, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  new Function("exports", "require", outputText)(exports, path => dependencies[path]);
  return exports;
}

const {
  defaultWindowExperiment, readWindowExperiment, windowBudget, windowComparisonCsv,
  windowDistribution, windowExperimentSearch, windowPresets, windowReplay,
} = await load("fishing-window-lab", {
  "./csv-row": await load("csv-row"),
  "./fishing-sample": await load("fishing-sample"),
});
const half = { actions: 3, intuition: 1, setupBite: 50, setupLand: 100, targetBite: 50, targetLand: 100 };
const certain = { ...half, setupBite: 100, targetBite: 100 };

test("repeated setup, one target attempt and a last-action setup split the window correctly", () => {
  assert.deepEqual(windowDistribution(half), {
    caught: .375, waiting: .125, expired: .375, closed: .125, curve: [0, 0, .25, .375],
  });
  assert.deepEqual(windowDistribution({ ...certain, actions: 1 }), {
    caught: 0, waiting: 0, expired: 0, closed: 1, curve: [0, 0],
  });
  assert.equal(windowDistribution({ ...certain, actions: 2 }).caught, 1);
  assert.equal(windowDistribution({ ...certain, actions: 2, targetLand: 0 }).expired, 1);
});

test("presets conserve probability and produce monotone per-action success", () => {
  for (const preset of windowPresets) {
    for (const setup of [preset.a, preset.b]) {
      const { caught, waiting, expired, closed, curve } = windowDistribution(setup);
      assert.ok(Math.abs(caught + waiting + expired + closed - 1) < 1e-12);
      assert.equal(curve.length, setup.actions + 1);
      assert.ok(curve.every((value, index) => index === 0 || value >= curve[index - 1]));
    }
    assert.ok(windowDistribution(preset.b).caught > windowDistribution(preset.a).caught);
  }
});

test("the shared replay seed is deterministic and separates a bite from landing", () => {
  assert.deepEqual(windowReplay(certain, 23), [
    { action: 1, event: "setupLanded", remaining: 1 },
    { action: 2, event: "caught", remaining: 0 },
  ]);
  assert.equal(windowReplay({ ...certain, targetLand: 0 }, 23).at(-1).event, "targetSlip");
  assert.equal(windowReplay({ ...certain, setupLand: 0 }, 23).at(-1).event, "setupSlip");
  assert.deepEqual(windowReplay(half, 23), windowReplay(half, 23));
});

test("window budgets, CSV and share links preserve the same comparison", () => {
  const experiment = { a: half, b: certain, seed: 142, windows: 2 };
  assert.equal(windowBudget(.375, .9), 5);
  assert.equal(windowBudget(0, .9), null);
  assert.equal(windowBudget(1, .9), 1);
  assert.deepEqual(readWindowExperiment(windowExperimentSearch(experiment)), experiment);
  assert.deepEqual(readWindowExperiment("?a=0,1,50,100,50,100&b=invalid&windows=101&seed=-5"), defaultWindowExperiment);
  assert.deepEqual(windowComparisonCsv(experiment).split("\r\n"), [
    '"windows","A_caught_pct","B_caught_pct","A_no_catch_pct","B_no_catch_pct"',
    '"0","0.000000","0.000000","100.000000","100.000000"',
    '"1","37.500000","100.000000","62.500000","0.000000"',
    '"2","60.937500","100.000000","39.062500","0.000000"',
  ]);
});

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const modules = new Map();
async function load(name) {
  const source = await readFile("lib/" + name + ".ts", "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  new Function("exports", "require", outputText)(exports, path => modules.get(path));
  modules.set("./" + name, exports);
  return exports;
}

await load("csv-row");
const { qualifyingLap } = await load("qualifying-desk");
const { defaultWeekend, readWeekend, raceTrace, weekendCsv, weekendSearch, weekendRaces } = await load("race-weekend-sim");
const manage = { pace: "manage", pit: null };
const wet = { pace: "manage", pit: "wet" };

test("the grid follows qualifying and race shares preserve every decision", () => {
  for (const race of weekendRaces) {
    const state = { ...defaultWeekend(race.id), tyre: "soft", calls: [manage, manage, wet, manage] };
    assert.deepEqual(readWeekend(weekendSearch(state)), state);
    assert.equal(state.grid, qualifyingLap(state.scenario, state.plan).position ?? 4);
    assert.deepEqual(raceTrace(state).slice(0, 6), raceTrace({ ...state, calls: state.calls.slice(0, 2) }));
  }
  assert.equal(defaultWeekend("clock").grid, 4);
  assert.deepEqual(readWeekend("?calls=attack.wet,manage.stay").calls, []);
  assert.deepEqual(readWeekend("?calls=attack.stay,manage.invalid,manage.stay").calls, [{ pace: "attack", pit: null }]);
});

test("switching to wets changes a rainy stint and the reference stays on wets", () => {
  const metro = defaultWeekend("metro");
  const stay = raceTrace({ ...metro, calls: Array(4).fill(manage) });
  const change = { ...metro, calls: [manage, manage, wet, manage] };
  const changed = raceTrace(change);
  const reference = raceTrace(change, true);
  assert.deepEqual(changed.slice(0, 6), stay.slice(0, 6));
  assert.equal(changed[6].condition, "rain");
  assert.equal(changed[6].pit, "wet");
  assert.equal(reference[9].pit, null);
  assert.ok(changed[11].cars[changed[11].position - 1].time < stay[11].cars[stay[11].position - 1].time);
  assert.equal(weekendCsv(change, changed, reference).split("\r\n").length, 13);
});

test("safety-car laps compress the field and every lap preserves four unique cars", () => {
  for (const race of weekendRaces) {
    const rows = raceTrace({ ...defaultWeekend(race.id), calls: [manage, manage, manage, manage] });
    assert.equal(rows.length, 12);
    for (const row of rows) {
      assert.equal(new Set(row.cars.map(car => car.id)).size, 4);
      assert.equal(row.cars[row.position - 1].id, "19");
      assert.ok(row.cars.every((car, index) => !index || car.time >= row.cars[index - 1].time));
      if (row.condition === "safety") assert.ok(Math.abs(row.cars[3].time - row.cars[0].time - 2.55) < 1e-8);
    }
  }
});

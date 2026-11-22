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
const { defaultWeekend, readWeekend, liveRaceTrace, raceTrace, weekendCsv, weekendSearch, weekendRaces } = await load("race-weekend-sim");
const { readStrategyReview, stopAlternatives, strategyDeltas, strategyReviewCsv } = await load("race-strategy-review");
const { pitForecast } = await load("race-pit-forecast");
await load("race-championship");
await load("race-garage");
const { weatherResults, weatherScenarios, rankWeatherPlans, weatherRun, weatherCsv } = await load("race-weather-lab");
const { readLiveRace, liveRaceSearch, liveRaceStart, liveRaceRules } = await load("race-live");
const manage = { pace: "manage", pit: null };
const wet = { pace: "manage", pit: "wet" };

test("live strategy carries the same lap physics and rejects impossible pit instructions", () => {
  const baseline = { ...defaultWeekend("yellow"), calls: [manage, wet, manage, manage] };
  const start = liveRaceStart(baseline, 1);
  assert.deepEqual(readLiveRace(start).baseline, baseline);
  const state = readLiveRace(start + "&run=manage.stay,manage.stay,manage.stay,manage.wet,manage.stay,manage.stay,manage.medium");
  assert.equal(state.calls.length, 6);
  assert.equal(state.stops, 1);
  assert.equal(readLiveRace(start + "&run=manage.wet").calls.length, 0);
  assert.deepEqual(readLiveRace(liveRaceSearch(state)), state);
  assert.equal(liveRaceRules.scenarioCount, 12);
  assert.equal(new Set(Array.from({ length: 200 }, (_, index) => readLiveRace("?seed=sample-" + index).weather.id)).size, 12);
  const perLap = baseline.calls.flatMap(call => [call, { ...call, pit: null }, { ...call, pit: null }]);
  for (const weather of weatherScenarios) assert.deepEqual(liveRaceTrace(baseline, perLap, weather), raceTrace(baseline, false, weather));
});

test("weather comparisons use the same candidate and the fastest eligible plan in each condition", () => {
  const weekend = defaultWeekend("yellow");
  const plans = weatherResults(weekend);
  assert.equal(plans.length, 576);
  assert.ok(plans.every(plan => plan.candidate.grid === weekend.grid && plan.outcomes.length === 6));
  const ids = ["late", "crossover"];
  const ranked = rankWeatherPlans(plans, ids, 1, "regret");
  assert.equal(ranked.length, 90);
  assert.ok(ranked.every((row, index) => !index || row.regret >= ranked[index - 1].regret));
  for (let index = 0; index < ids.length; index++) {
    assert.equal(Math.min(...ranked.map(row => row.outcomes[index].regret)), 0);
    const candidate = ranked[0];
    const scenario = weatherScenarios.find(item => item.id === ids[index]);
    const trace = weatherRun(candidate.plan.candidate, scenario);
    assert.equal(trace[6].condition, index === 1 ? "safety" : "dry");
    assert.equal(trace[9].condition, "rain");
    assert.equal(candidate.outcomes[index].position, trace.at(-1).position);
  }
  assert.equal(weatherCsv(ranked, ids).split("\r\n").length, 181);
  assert.deepEqual(weatherRun(ranked[0].plan.candidate, weatherScenarios[5]), raceTrace(ranked[0].plan.candidate));
});

test("race forecasts rank each initial decision and preserve earlier stops", () => {
  for (const race of weekendRaces) {
    const start = defaultWeekend(race.id);
    assert.equal(pitForecast(start, "attack"), null);
    const history = [manage, { pace: "attack", pit: "soft" }, { pace: "save", pit: null }];
    for (let length = 1; length <= history.length; length++) {
      const calls = history.slice(0, length);
      const current = { ...start, calls };
      const forecast = pitForecast(current, "attack");
      assert.equal(forecast.count, 4 ** (4 - length));
      assert.equal(forecast.alternatives.length, 4);
      assert.deepEqual(forecast.baseline.stops, []);
      const actual = raceTrace({ ...current, calls: [...calls, { pace: "attack", pit: null }, manage, manage].slice(0, 4) }).at(-1);
      assert.equal(forecast.baseline.time, actual.cars[actual.position - 1].time);
      for (const [index, option] of forecast.alternatives.entries()) {
        assert.ok(!index || option.time >= forecast.alternatives[index - 1].time);
        const nextLap = length * 3 + 1;
        assert.equal(option.stops.find(stop => stop.lap === nextLap)?.tyre ?? null, option.pit);
        assert.ok(option.stops.every(stop => stop.lap >= nextLap));
      }
      assert.deepEqual(current.calls, history.slice(0, length));
    }
  }
});

test("pit comparisons retain the grid, tyres and pace and only change the stop", () => {
  const state = { ...defaultWeekend("metro"), tyre: "soft", calls: [{ pace: "attack", pit: null }, manage, wet, { pace: "save", pit: null }] };
  const { plan, comparison } = readStrategyReview(weekendSearch(state) + "&comparison=10-wet");
  assert.deepEqual(plan, state);
  assert.equal(comparison, "10-wet");
  const options = stopAlternatives(plan);
  assert.equal(new Set(options.map(item => item.id)).size, 64);
  assert.deepEqual([0, 1, 2, 3].map(count => options.filter(item => item.stops.length === count).length), [1, 9, 27, 27]);
  for (const [index, item] of options.entries()) {
    assert.equal(item.candidate.grid, state.grid);
    assert.equal(item.candidate.tyre, state.tyre);
    assert.deepEqual(item.candidate.calls.map(call => call.pace), state.calls.map(call => call.pace));
    assert.deepEqual(item.rows.filter(row => row.pit).map(row => ({ lap: row.lap, tyre: row.pit })), item.stops);
    assert.ok(index === 0 || item.time >= options[index - 1].time);
  }
  const original = raceTrace(plan);
  assert.deepEqual(options.find(item => item.id === "7-wet").rows, original);
  const late = options.find(item => item.id === comparison);
  assert.ok(late.time > options.find(item => item.id === "7-wet").time);
  const deltas = strategyDeltas(original, late.rows);
  assert.deepEqual(deltas.slice(0, 6), Array(6).fill(0));
  assert.equal(deltas.at(-1), late.time - options.find(item => item.id === "7-wet").time);
  const csv = strategyReviewCsv(plan, original, late.rows).split("\r\n");
  assert.equal(csv.length, 13);
  assert.deepEqual(csv[7].split(",").slice(6, 10), ['"wet"', '"soft"', '"wet"', '""']);
});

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

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

async function load(name, dependency) {
  const source = await readFile(`lib/${name}.ts`, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  new Function("exports", "require", outputText)(exports, () => dependency);
  return exports;
}

const {
  bestRelease, lastRelease, prepDuration, prepModes, qualifyingCsv, qualifyingLap, qualifyingScenarios,
  qualifyingSearch, readQualifyingPlan, releaseOptions,
} = await load("qualifying-desk", await load("csv-row"));
const [harbour, granite, , yellow, clock] = qualifyingScenarios;

test("track evolution can be outweighed by following another car into a sector", () => {
  const clear = qualifyingLap(harbour, { release: 64, prep: "balanced" });
  const traffic = qualifyingLap(harbour, { release: 66, prep: "balanced" });
  assert.ok(traffic.sectors[0].grip > clear.sectors[0].grip);
  assert.equal(clear.sectors[0].car, null);
  assert.equal(traffic.sectors[0].car, "62");
  assert.equal(traffic.sectors[0].loss, .43);
  assert.ok(traffic.time > clear.time);
});

test("warm-up gains are largest in sector one and change the start deadline margin", () => {
  const quick = qualifyingLap(granite, granite.opening);
  const warm = qualifyingLap(granite, { ...granite.opening, prep: "build" });
  assert.equal(quick.sectors[0].cold, .714);
  assert.equal(warm.sectors[0].cold, 0);
  assert.equal(warm.start - quick.start, 12);
});

test("only sector overlap invalidates a yellow-flag lap and the exact cutoff is legal", () => {
  const flagged = qualifyingLap(yellow, yellow.opening);
  assert.equal(flagged.status, "yellow");
  assert.equal(flagged.position, null);
  assert.deepEqual(flagged.sectors.map(sector => sector.yellow), [false, true, false]);
  assert.equal(qualifyingLap(yellow, { release: 0, prep: "balanced" }).status, "valid");
  assert.equal(qualifyingLap(yellow, { release: 80, prep: "balanced" }).status, "valid");
  const atCutoff = qualifyingLap(clock, { release: clock.deadline - prepDuration.push, prep: "push" });
  assert.equal(atCutoff.start, clock.deadline);
  assert.equal(atCutoff.status, "valid");
  assert.equal(qualifyingLap(clock, { ...atCutoff.plan, prep: "balanced" }).status, "late");
});

test("release search, CSV and shared parameters preserve the same plan space", () => {
  for (const scenario of qualifyingScenarios) {
    for (const prep of prepModes) {
      const options = releaseOptions(scenario, prep);
      const fastest = bestRelease(options);
      assert.equal(options.length, lastRelease(scenario) - (scenario.opens ?? 0) + 1);
      assert.equal(options.at(-1).status, "late");
      if (scenario === clock && prep !== "push") {
        assert.equal(fastest, null);
        continue;
      }
      assert.equal(fastest.status, "valid");
      assert.equal(fastest.time, Math.min(...options.filter(option => option.status === "valid").map(option => option.time)));
      assert.deepEqual(readQualifyingPlan(qualifyingSearch(scenario, fastest.plan)), { scenario, plan: fastest.plan });
    }
    const lines = qualifyingCsv(scenario).split("\r\n");
    assert.equal(lines.length, 1 + prepModes.length * (lastRelease(scenario) - (scenario.opens ?? 0) + 1));
    assert.match(lines.at(-1), /"build".*"late",""/);
  }
  assert.deepEqual(readQualifyingPlan("?circuit=unknown&release=99.5&prep=x"), { scenario: harbour, plan: harbour.opening });
  assert.deepEqual(readQualifyingPlan("?circuit=clock&release=56"), { scenario: clock, plan: clock.opening });
});

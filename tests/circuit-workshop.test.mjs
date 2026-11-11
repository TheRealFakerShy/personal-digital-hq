import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

async function load(path, dependency) {
  const source = await readFile(path, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  new Function("exports", "require", outputText)(exports, () => dependency);
  return exports;
}
const apex = await load("lib/apex-circuit.ts");
const workshop = await load("lib/circuit-workshop.ts", apex);
const { circuitPreset, circuitPresets, circuitHash, readCircuitHash, circuitJson, readCircuit,
  inspectCircuit, circuitReference, circuitTraceAt, circuitSignature, readCircuitBests } = workshop;

test("all four custom circuits are drivable with complete reference laps and three ordered sector times", () => {
  for (const [index] of circuitPresets.entries()) {
    const { geometry, issue } = inspectCircuit(circuitPreset(index, "en").points);
    assert.equal(issue, null);
    const reference = circuitReference(geometry);
    assert.equal(reference.lap.car.distance, geometry.length);
    assert.equal(reference.lap.splits.length, 3);
    assert.ok(reference.lap.splits.every((time, i) => time > (reference.lap.splits[i - 1] ?? 0)));
    assert.equal(reference.lap.splits[2], reference.lap.car.finish);
    assert.equal(circuitTraceAt(reference.trace, "time", reference.lap.car.finish).distance, geometry.length);
    const time = circuitTraceAt(reference.trace, "distance", geometry.length / 3).time;
    assert.ok(Math.abs(time - reference.lap.splits[0]) < .05);
  }
});

test("start-line rotation and direction reversal preserve course length and use distinct best-lap keys", () => {
  const { points } = circuitPreset(0, "en");
  const rotated = [...points.slice(3), ...points.slice(0, 3)];
  const reversed = [points[0], ...points.slice(1).reverse()];
  const length = inspectCircuit(points).geometry.length;
  for (const alternative of [rotated, reversed]) {
    const result = inspectCircuit(alternative);
    assert.equal(result.issue, null);
    assert.ok(Math.abs(result.geometry.length - length) < 1e-8);
    assert.notEqual(circuitSignature(alternative), circuitSignature(points));
  }
});

test("malformed layout files are rejected and geometric issues remain editable", () => {
  const design = circuitPreset(0, "zh");
  assert.deepEqual(readCircuit(circuitJson(design)), design);
  assert.deepEqual(readCircuitHash(circuitHash(design)), design);
  assert.equal(readCircuitHash("#circuit=%"), null);
  for (const points of [design.points.slice(0, 4), [[64, 70], ...design.points.slice(1)], [[65.1, 80], ...design.points.slice(1)]]) {
    assert.equal(readCircuit(JSON.stringify({ ...design, points })), null);
  }
  const repeated = [design.points[0], ...design.points];
  assert.equal(inspectCircuit(repeated).issue, "spacing");
  const crossing = [[150, 150], [850, 485], [830, 150], [130, 485], [95, 385], [105, 250]];
  assert.equal(inspectCircuit(crossing).issue, "overlap");
  assert.ok(readCircuit(circuitJson({ ...design, points: crossing })));
});

test("best-lap persistence rejects incomplete, unordered or inconsistent timing", () => {
  const signature = circuitSignature(circuitPreset(1, "en").points);
  const valid = { signature, time: 33, splits: [11, 24, 33] };
  assert.deepEqual(readCircuitBests(JSON.stringify([valid, { ...valid, splits: [11, 10, 33] },
    { ...valid, splits: [11, 24, 34] }, { ...valid, signature: "incorrect" }])), [valid]);
});

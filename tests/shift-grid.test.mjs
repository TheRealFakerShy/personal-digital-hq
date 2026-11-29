import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const modules = new Map();
function load(name) {
  const path = "lib/" + name.replace(/^\.\//, "") + ".ts";
  if (!modules.has(path)) {
    const { outputText } = ts.transpileModule(readFileSync(path, "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    });
    const exports = {};
    modules.set(path, exports);
    new Function("exports", "require", outputText)(exports, load);
  }
  return modules.get(path);
}

const { shiftCases, shiftIds } = load("shift-grid");
const { blankShift, decodeShift, encodeShift, shiftCsv, shiftIssue, solveShift } = load("shift-grid-model");
const bestFinishes = { pit: 10, ferry: 10, delivery: 11, arcade: 8, interchange: 10, print: 9, party: 8, final: 12 };

function enumerate(puzzle, limit) {
  const occupied = puzzle.lanes.map(() => Array(limit).fill(false));
  const finishes = [];
  for (const { lane, start, end } of puzzle.closures) {
    occupied[lane].fill(true, start, end);
  }

  function place(index) {
    if (index === puzzle.tasks.length) return true;
    const { lane, release, due, duration, after } = puzzle.tasks[index];
    const earliest = Math.max(release, ...after.map(predecessor => {
      assert.ok(predecessor < index, "independent enumeration expects predecessors first");
      return finishes[predecessor];
    }));
    for (let start = earliest; start + duration <= Math.min(due, limit); start++) {
      const finish = start + duration;
      if (occupied[lane].slice(start, finish).some(Boolean)) continue;
      occupied[lane].fill(true, start, finish);
      finishes[index] = finish;
      if (place(index + 1)) return true;
      occupied[lane].fill(false, start, finish);
    }
    return false;
  }

  return place(0);
}

test("all eight schedules have a valid optimum and no earlier finish", () => {
  assert.deepEqual(shiftIds, Object.keys(bestFinishes));
  assert.equal(shiftIds.reduce((count, id) => count + shiftCases[id].tasks.length, 0), 48);
  for (const id of shiftIds) {
    const puzzle = shiftCases[id];
    const { plan, finish } = solveShift(puzzle);
    assert.equal(finish, bestFinishes[id], id);
    assert.ok(plan.every((start, index) => shiftIssue(puzzle, plan, index, start) === null), id);
    assert.ok(enumerate(puzzle, finish), id);
    assert.equal(enumerate(puzzle, finish - 1), false, id);
  }
});

test("locked jobs, resource conflicts, dependencies and impossible partial schedules", () => {
  const { pit } = shiftCases;
  const empty = blankShift(pit);
  assert.deepEqual(shiftIssue(pit, empty, 1, 3), { kind: "closure", closure: 0 });
  assert.deepEqual(shiftIssue(pit, empty, 0, 4), { kind: "window" });
  assert.deepEqual(shiftIssue(pit, [0, null, null, null, null], 2, 2), { kind: "overlap", other: 0 });
  const blocked = [null, 2, null, null, null];
  assert.equal(shiftIssue(pit, empty, 1, 2), null);
  assert.deepEqual(shiftIssue(pit, blocked, 0, 0), { kind: "before", other: 1 });
  assert.equal(solveShift(pit, blocked), null);
  const locked = [0, null, 3, null, 10];
  assert.deepEqual(solveShift(pit, locked), { plan: [0, 5, 3, 7, 10], finish: 11 });
});

test("bilingual boards round-trip safely, export CSV and ship the genuine puzzle data", () => {
  const { pit } = shiftCases;
  const plan = [0, null, 3, null, null];
  assert.deepEqual(decodeShift(encodeShift("pit", plan)), { id: "pit", plan });
  for (const invalid of [null, "2.pit.0.x.3.x.x", "1.constructor.0.x.3.x.x", "1.pit.0.x", "1.pit.0.x.1.x.x", "1.pit.0.5.3.7.99"]) {
    assert.equal(decodeShift(invalid), null);
  }
  assert.match(shiftCsv(pit, plan, "zh"), /"准备 A 车轮胎","轮胎位",0,3,0,6\r\n/);
  const api = JSON.parse(readFileSync("out/api/shift-grid.json", "utf8"));
  assert.equal(api.version, 1);
  assert.equal(api.fictional, true);
  for (const id of shiftIds) {
    assert.deepEqual(api.puzzles[id], { ...shiftCases[id], optimal: solveShift(shiftCases[id]) });
  }
});

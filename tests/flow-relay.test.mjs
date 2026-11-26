import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const source = await readFile("lib/flow-relay.ts", "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
const model = {};
new Function("exports", compiled.outputText)(model);
const { relayStudies, baseline, simulateRelay, decodeRelay, relayHash, relaySweep, relayAssist, relayCsv } = model;

test("the disruption holds the station for the specified ticks and propagates to the upstream desk", () => {
  const [study] = relayStudies;
  const reference = simulateRelay(study, baseline, true);
  const fasterIntake = simulateRelay(study, { ...baseline, assist: 0 }, true);
  const fasterPrep = simulateRelay(study, { ...baseline, assist: 1 }, true);
  assert.equal(reference.summary.finish, 36);
  assert.equal(reference.summary.blocked[0], 18);
  assert.equal(fasterIntake.summary.finish, reference.summary.finish);
  assert.equal(fasterIntake.summary.blocked[0], 21);
  assert.equal(fasterPrep.summary.finish, 24);
  assert.ok(fasterPrep.summary.onTime > reference.summary.onTime);
  assert.deepEqual(reference.frames.filter(frame => frame.stations[1].state === "paused").map(frame => frame.time), [8, 9, 10, 11]);
  assert.equal(simulateRelay(study, baseline, false).frames.some(frame => frame.stations[1].state === "paused"), false);
});

test("all 384 plans keep job order, capacities and arrivals consistent", () => {
  for (const study of relayStudies) for (const assist of relayAssist) for (const disruption of [false, true]) {
    const alternatives = relaySweep(study, assist, disruption).flat();
    assert.equal(alternatives.length, 12);
    for (const { plan, summary } of alternatives) {
      const run = simulateRelay(study, plan, disruption);
      assert.deepEqual(summary, run.summary);
      assert.equal(run.frames.length, summary.finish + 1);
      assert.deepEqual(run.frames.at(-1).completed, study.jobs.map(job => job.id));
      assert.equal(run.jobs.filter(job => job.finished <= job.due).length, summary.onTime);
      const encoded = relayHash({ study: study.id, plan, disruption });
      assert.deepEqual(decodeRelay("#" + encoded), { study: study.id, plan, disruption });
      for (const [index, job] of run.jobs.entries()) {
        assert.ok(job.admitted >= job.arrival);
        assert.ok(job.finished >= job.admitted + 3);
        if (index) assert.ok(job.admitted - run.jobs[index - 1].admitted >= plan.spacing);
      }
      for (const frame of run.frames) {
        const ids = [...frame.outside, ...frame.completed, ...frame.stations.flatMap(s => [...s.waiting, ...(s.active ? [s.active.id] : [])])];
        assert.equal(new Set(ids).size, ids.length);
        assert.equal(ids.length, study.jobs.filter(job => job.arrival < frame.time).length);
        assert.ok(frame.stations.every(station => station.waiting.length <= plan.buffer));
      }
      assert.equal(summary.blocked.reduce((total, count) => total + count, 0), run.jobs.reduce((total, job) => total + job.blocked, 0));
    }
  }
});

test("only valid shared plans load and the export preserves original targets and each run", () => {
  for (const hash of ["#relay=v2:orders:1:0:-1:1", "#relay=v1:orders:5:0:-1:1", "#relay=v1:unknown:1:0:-1:1", "#relay=v1:orders:1:0:-1:1/extra"]) assert.equal(decodeRelay(hash), null);
  const [study] = relayStudies;
  const reference = simulateRelay(study, baseline, true);
  const trial = simulateRelay(study, { ...baseline, assist: 1 }, true);
  const rows = relayCsv({ baseline: reference, plan: trial }).trim().split("\r\n");
  assert.equal(rows.length, study.jobs.length + 1);
  assert.deepEqual(rows[1].split(",").map(Number), [1, 0, 9, 0, 0, 5, 4, 0, 0]);
});

test("both language pages and the same-origin JSON describe the same four scenarios", async () => {
  const files = await Promise.all([
    readFile("out/explore/flow-relay.html", "utf8"),
    readFile("out/zh/explore/flow-relay.html", "utf8"),
    readFile("out/api/flow-relay.json", "utf8"),
  ]);
  assert.match(files[0], /<title>Flow Relay/);
  assert.match(files[1], /<title>流程接力实验室/);
  const data = JSON.parse(files[2]);
  assert.equal(data.illustrative, true);
  assert.deepEqual(data.studies, relayStudies);
});

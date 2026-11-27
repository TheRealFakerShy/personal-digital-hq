import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const source = await readFile("lib/resilience.ts", "utf8");
const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
const model = {};
new Function("exports", outputText)(model);
const { studies, runStudy, comparePlans, planCost, planCsv, budgets, readSetup, setupCode } = model;

test("each dependency points upstream, each outcome has value and all normal operations work", () => {
  for (const study of studies) {
    const known = new Set();
    for (const row of study.rows) {
      for (const item of row) {
        assert.ok(item.needs.every(group => group.length > 0 && group.every(id => known.has(id))), item.id);
        assert.equal(known.has(item.id), false);
      }
      row.forEach(item => known.add(item.id));
    }
    assert.ok(study.incidents.every(event => event.fails.every(id => study.rows[0].some(item => item.id === id))));
    const normal = runStudy(study, "none", 0);
    assert.equal(normal.score, normal.total);
    assert.ok(study.rows.at(-1).every(item => item.value > 0));
  }
});

test("independent lines and partial fallbacks keep their distinct outcomes", () => {
  const [branch, pit, raid, city] = studies;
  assert.equal(runStudy(branch, "network-loss", 4).score, 1);
  assert.equal(runStudy(branch, "network-loss", 3).score, 6);
  assert.equal(runStudy(pit, "wall-outage", 1).states.release, "blocked");
  assert.equal(runStudy(pit, "wall-outage", 5).states.release, "up");
  assert.equal(runStudy(raid, "combined", 3).score, 3);
  assert.equal(runStudy(raid, "combined", 7).score, 5);
  assert.equal(runStudy(city, "combined", 3).states.change, "blocked");
  assert.equal(runStudy(city, "combined", 5).score, 6);
});

test("each budget ranks all affordable subsets consistently and shares only valid setups", () => {
  for (const study of studies) for (const budget of budgets) {
    const plans = comparePlans(study, budget);
    assert.equal(plans.length, Array.from({ length: 8 }, (_, mask) => planCost(study, mask)).filter(cost => cost <= budget).length);
    for (const [index, plan] of plans.entries()) {
      assert.ok(plan.cost <= budget);
      assert.equal(plan.worst, Math.min(...plan.results));
      assert.equal(plan.combined, plan.results.reduce((total, value) => total + value, 0));
      if (index > 0) {
        const prev = plans[index - 1];
        assert.ok((prev.worst - plan.worst || prev.combined - plan.combined || plan.cost - prev.cost || plan.mask - prev.mask) > 0);
      }
      for (const event of ["none", ...study.incidents.map(item => item.id)]) {
        const setup = { study: study.id, incident: event, mask: plan.mask, budget };
        assert.deepEqual(readSetup(setupCode(setup)), setup);
      }
    }
    const csv = planCsv(study, budget).trimEnd().split("\r\n");
    assert.equal(csv.length, plans.length + 1);
    const columns = csv[0].split(",");
    const values = csv[1].split(",").map(Number);
    assert.deepEqual(values.slice(0, 7), [plans[0].mask, plans[0].cost, ...plans[0].results, plans[0].worst, plans[0].combined]);
    for (const node of study.rows.flat().filter(item => item.safeguard !== undefined)) {
      assert.equal(values[columns.indexOf(node.id + "_enabled")], (plans[0].mask >> node.safeguard) & 1);
    }
  }
  for (const hash of ["city.none.2.7", "city.fake.4.0", "fake.none.4.0", "city.none.4.8", "city.none.4.0.extra"]) assert.equal(readSetup(hash), undefined);
});

test("the bilingual pages, editorial note and JSON endpoint make it into the static export", async () => {
  const [en, zh, noteEn, noteZh, api] = await Promise.all([
    readFile("out/explore/resilience.html", "utf8"),
    readFile("out/zh/explore/resilience.html", "utf8"),
    readFile("out/life/notes/does-the-backup-have-its-own-route.html", "utf8"),
    readFile("out/zh/life/notes/does-the-backup-have-its-own-route.html", "utf8"),
    readFile("out/api/resilience.json", "utf8"),
  ]);
  assert.match(en, /<title>Resilience Lab/);
  assert.match(zh, /<title>故障演练室/);
  assert.match(noteEn, /href="\/explore\/resilience"/);
  assert.match(noteZh, /href="\/zh\/explore\/resilience"/);
  assert.deepEqual(JSON.parse(api).studies, studies);
});

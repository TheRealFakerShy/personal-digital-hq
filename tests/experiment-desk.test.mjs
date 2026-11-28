import assert from "node:assert/strict";
import { readFile, readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";
import { promisify } from "node:util";

const loaded = new Map();
function load(name) {
  const path = name.replace("@/", "") + ".ts";
  if (loaded.has(path)) return loaded.get(path);
  const { outputText } = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  loaded.set(path, exports);
  new Function("exports", "require", outputText)(exports, load);
  return exports;
}

const { archive, entryLimit, keyToSnapshot, mergeEntries, readArchive, snapshotKey } = load("lib/experiment-record");
const { deskExamples, evaluateExperiment, measureComparison } = load("lib/experiment-results");

test("all published examples recompute exact documented results with comparable model units", () => {
  const examples = deskExamples.map(item => item.pair.map(evaluateExperiment));
  const values = examples.map(pair => pair.map(run => run.metrics[0].value));
  assert.deepEqual(values, [[null, 14], [4, 10], [0, 3], [77.2, 96]]);
  const lunch = measureComparison(...examples[1]);
  assert.deepEqual(lunch[1].metric.value, 36);
  assert.deepEqual(lunch[1].next.value, 24);
  assert.deepEqual(lunch[1].change, -12);
  assert.equal(measureComparison(examples[0][1], examples[1][1]), undefined);
  assert.equal(measureComparison(...examples[0])[0].change, null);
  assert.match(examples[3][0].facts[0].en, /Keep both windows/);
  assert.match(examples[3][1].facts[0].en, /Undercut now/);
});

test("portable snapshots retain parameters while archive merge preserves local notes and capacity", () => {
  const [a, b] = deskExamples[1].pair;
  assert.deepEqual(keyToSnapshot(snapshotKey(a)), a);
  assert.equal(keyToSnapshot("bad|#payload"), undefined);
  assert.equal(keyToSnapshot(snapshotKey(a) + "|extra"), undefined);
  assert.equal(evaluateExperiment({ tool: "relay", code: "relay=v1:orders:9:0:0:1" }), undefined);
  const original = [{ setup: a, note: "只调整备餐。\nCheck again next week." }];
  const result = mergeEntries(original, [{ setup: a, note: "Overwrite" }, { setup: b, note: "" }]);
  assert.deepEqual(result, [...original, { setup: b, note: "" }]);
  assert.deepEqual(readArchive(archive(result)), result);
  assert.equal(readArchive(archive([...result, original[0]])), undefined);
  assert.equal(readArchive(archive([{ setup: a, note: "a".repeat(361) }])), undefined);
  const full = Array.from({ length: entryLimit }, (_, i) => ({ setup: { tool: "relay", code: String(i) }, note: "" }));
  assert.equal(mergeEntries(full, original), undefined);
});

test("both editions, two notes and the public dataset link to the same four examples", async () => {
  const read = promisify(readFile);
  for (const prefix of ["", "zh/"]) {
    const page = await read(`out/${prefix}explore/experiment-desk.html`, "utf8");
    assert.match(page, /id="experiment-compare"/);
    assert.match(page, /href="\/api\/experiment-desk.json"/);
    for (const [slug, example] of [["keep-the-setting-together-with-the-result", "lunch"], ["the-pit-call-and-the-weight", "pit"]]) {
      const note = await read(`out/${prefix}life/notes/${slug}.html`, "utf8");
      assert.match(note, new RegExp(`href="/${prefix}explore/experiment-desk\\?example=${example}#experiment-compare"`));
    }
  }
  const source = JSON.parse(await read("out/api/experiment-desk.json", "utf8"));
  assert.equal(source.version, 1);
  assert.deepEqual(source.examples.map(item => item.results), deskExamples.map(item => item.pair.map(evaluateExperiment)));
});

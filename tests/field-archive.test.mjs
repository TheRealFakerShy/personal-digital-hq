import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const source = await readFile("lib/field-archive.ts", "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const model = {};
new Function("exports", outputText)(model);
const { defaultArchiveView, readArchiveView, archiveSearch, archivePeriods, filterArchive, toggleArchiveCompare } = model;
const records = [
  { id: "a", period: "2023", kind: "project", topics: ["places", "systems"], search: "cornell greenway 康奈尔 绿道 2023" },
  { id: "b", period: "2026", kind: "note", topics: ["places"], search: "singapore walk 新加坡 步行 2026" },
  { id: "c", period: "tools", kind: "tool", topics: ["systems"], search: "queue studio 排队实验" },
];

test("combined archive filters use normalized search and intersect year, type and topic", () => {
  const view = { ...defaultArchiveView, query: "ＣＯＲＮＥＬＬ 绿道", period: "2023", kind: "project", topic: "places" };
  assert.deepEqual(filterArchive(records, view).map(record => record.id), ["a"]);
  assert.deepEqual(filterArchive(records, { ...view, period: "2026" }), []);
  assert.deepEqual(archivePeriods(records), ["2026", "2023", "tools"]);
});

test("share links retain filters and sanitize duplicate, unknown and excess comparison IDs", () => {
  const view = readArchiveView("?type=project&topic=places&year=2023&q=greenway+绿道&compare=b,b,missing,a,c", records);
  assert.deepEqual(view.compare, ["b", "a"]);
  assert.deepEqual(readArchiveView(archiveSearch(view), records), view);
  assert.equal(readArchiveView(archiveSearch({ ...view, query: "greenway " }), records).query, "greenway ");
  assert.deepEqual(readArchiveView("?type=wrong&topic=wrong&year=bogus&compare=missing", records), defaultArchiveView);
});

test("comparison selection remains ordered, supports removal and caps at two records", () => {
  assert.deepEqual(toggleArchiveCompare(["b"], "a"), ["b", "a"]);
  assert.deepEqual(toggleArchiveCompare(["b", "a"], "c"), ["b", "a"]);
  assert.deepEqual(toggleArchiveCompare(["b", "a"], "b"), ["a"]);
});

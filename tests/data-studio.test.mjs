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
const model = await load("lib/data-studio.ts", await load("lib/csv-row.ts"));
const { readDataTable, dataNumber, filterData, buildDataChart, filteredDataCsv } = model;
const settings = { kind: "line", x: 0, y: 1, compare: 2, bins: 6, filter: null };

test("CSV and TSV retain quoted delimiters, escaped quotes, multiline values and explicit blanks", () => {
  const csv = '\uFEFFx,note\r\n1,"Quoted, ""line""\r\nnext"\r\n2,\r\n';
  assert.deepEqual(readDataTable(csv).table, { headers: ["x", "note"], rows: [["1", 'Quoted, "line"\r\nnext'], ["2", ""]] });
  assert.deepEqual(readDataTable('\nindex\t"label,unit"\n5\t"hello\tworld"').table?.rows, [["5", "hello\tworld"]]);
  assert.deepEqual(readDataTable('x\n""\n7').table?.rows, [[""], ["7"]]);
});

test("malformed input is rejected with its record position and bounded parsing", () => {
  assert.deepEqual(readDataTable("a,b\n1"), { error: "shape", row: 2 });
  assert.deepEqual(readDataTable('a,b\n1,"unfinished'), { error: "quotes", row: 2 });
  assert.deepEqual(readDataTable('a,b\n1,"closed"text'), { error: "quotes", row: 2 });
  assert.equal(readDataTable("a,a\n1,2").error, "headers");
  assert.equal(readDataTable("x".repeat(2_000_001)).error, "size");
  assert.equal(readDataTable("x\n" + "1\n".repeat(20_001)).error, "limits");
});

test("filtered charts retain source row identity, sort numeric X and separate blanks from zeros", () => {
  const table = readDataTable("x,a,b,group\n5,3,,one\n2,0,4,one\ninvalid,9,9,one\n3,1,1,two").table;
  const chart = buildDataChart(filterData(table, { column: 3, value: "one" }), settings);
  assert.deepEqual(chart.points.map(point => [point.row.index, point.x, point.values]), [[1, 2, [0, 4]], [0, 5, [3, null]]]);
  assert.equal(chart.skippedX, 1);
  assert.deepEqual(chart.stats[0], { count: 2, mean: 1.5, median: 1.5, min: 0, max: 3 });
  assert.equal(chart.stats[1].count, 1);
  assert.equal(dataNumber("0x10"), null);
  assert.equal(dataNumber("1e+2"), 100);
  assert.equal(dataNumber(" "), null);
});

test("histograms share intervals and count both endpoints, including a constant column", () => {
  const table = readDataTable("x,a,b\n1,0,3\n2,6,6\n3,,1").table;
  const chart = buildDataChart(filterData(table, null), { ...settings, kind: "histogram" });
  assert.equal(chart.bins.length, 6);
  assert.deepEqual(chart.bins[0].counts, [1, 0]);
  assert.deepEqual(chart.bins[5].counts, [1, 1]);
  assert.deepEqual(chart.bins.reduce((totals, bin) => totals.map((value, i) => value + bin.counts[i]), [0, 0]), [2, 3]);
  const constant = readDataTable("n\n7\n7").table;
  const one = buildDataChart(filterData(constant, null), { ...settings, kind: "histogram", y: 0, compare: -1 });
  assert.deepEqual(one.bins, [{ from: 7, to: 7, counts: [2] }]);
});

test("filtered export preserves numeric lexemes and neutralizes spreadsheet formula strings", () => {
  const table = readDataTable("id,value,group\n001,-3.50,A\n010,=SUM(1),A\n012,8,B").table;
  const output = readDataTable(filteredDataCsv(table.headers, filterData(table, { column: 2, value: "A" }))).table;
  assert.deepEqual(output.rows, [["001", "-3.50", "A"], ["010", "'=SUM(1)", "A"]]);
});

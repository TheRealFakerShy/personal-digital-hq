import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import test from "node:test";

const cases = [
  ["out/work/kopi-and-co.html", "Forty minutes is not the limitation", "/zh/work/kopi-and-co"],
  ["out/zh/work/kopi-and-co.html", "四十分钟，准备好", "/work/kopi-and-co"],
];

test("Kopi & Co case-study routes are exported with reciprocal language discovery", async () => {
  for (const [path, phrase, alternate] of cases) {
    const html = await readFile(path, "utf8");
    assert.match(html, new RegExp(phrase));
    assert.match(html, new RegExp(alternate.replaceAll("/", "\\/")));
    assert.match(html, /Decision resolution cannot exceed data resolution|决策精度不能超过数据精度/);
  }
});

test("Kopi & Co evidence images are present", async () => {
  await Promise.all([1, 2, 3].map((number) => access(`public/work/kopi-and-co/screen-${number}.webp`)));
});


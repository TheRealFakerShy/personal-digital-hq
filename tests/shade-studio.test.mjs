import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import test from "node:test";
import ts from "typescript";

const require = createRequire(import.meta.url);
async function load(name, modules = {}) {
  const source = await readFile("lib/" + name + ".ts", "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  new Function("exports", "require", outputText)(exports, path => modules[path] ?? require(path));
  return exports;
}

const {
  blockShadow, routeShade, readShadeState, shadeSearch, shadeDay, shadeCsv, shadeDefault, shadeStudies,
} = await load("shade-studio", {
  "./city-observatory": await load("city-observatory"),
  "./cross-city-time": await load("cross-city-time"),
  "./csv-row": await load("csv-row"),
});

const box = (a, b, y0 = 0, y1 = 4) => [[a, y0], [b, y0], [b, y1], [a, y1]];

test("route clipping merges overlapping shadows and measures bends by distance", () => {
  const result = routeShade([[0, 2], [10, 2], [10, 5]], [box(1, 5), box(4, 7), box(8, 11)]);
  assert.equal(result.length, 13);
  assert.ok(Math.abs(result.shaded - 10) < 1e-12);
  assert.deepEqual(result.segments[0].intervals, [[.1, .7], [.8, 1]]);
  assert.equal(routeShade([[0, 10], [10, 10]], [box(2, 8)]).shaded, 0);
});

test("a 45-degree eastern sun projects west and a canopy casts only its roof shadow", () => {
  const block = { x: 10, y: 10, w: 2, d: 4, h: 4 };
  const path = [[0, 12], [15, 12]];
  assert.ok(Math.abs(routeShade(path, [blockShadow(block, 45, 90)]).shaded - 6) < 1e-10);
  assert.ok(Math.abs(routeShade(path, [blockShadow({ ...block, roof: true }, 45, 90)]).shaded - 2) < 1e-10);
  assert.deepEqual(blockShadow(block, -2, 90), []);
});

test("a Beijing winter tower reaches farther than the same summer tower", () => {
  const frames = shadeStudies.slice(1, 3).map(study => shadeDay(study.state).find(row => row.minute === 720));
  assert.ok(frames[1].altitude > frames[0].altitude);
  assert.ok(frames[0].b.shaded - frames[0].a.shaded > frames[1].b.shaded - frames[1].a.shaded);
});

test("share settings round-trip, a day has 57 local samples, and night shade is blank in CSV", () => {
  assert.deepEqual(readShadeState("?date=2026-02-29&minute=18&height=200&plan=unknown"), shadeDefault);
  for (const { state } of shadeStudies) {
    assert.deepEqual(readShadeState(shadeSearch(state)), state);
    const day = shadeDay(state);
    assert.equal(day.length, 57);
    assert.ok(day.every(row => row.b.shaded + 1e-8 >= row.a.shaded && row.b.share <= 1 + 1e-8));
    const lines = shadeCsv(state, day).split("\r\n");
    assert.equal(lines.length, 58);
    for (const [index, row] of day.entries()) {
      assert.equal(/,"",""$/.test(lines[index + 1]), !row.daylight);
    }
  }
  assert.ok(shadeDay(shadeDefault).some(row => !row.daylight));
  const ithaca = shadeStudies[3].state;
  const localFrame = shadeDay(ithaca).find(row => row.minute === 1080);
  assert.deepEqual({ altitude: localFrame.altitude, azimuth: localFrame.azimuth },
    require("suncalc").getPosition(new Date("2026-06-21T22:00:00Z"), 42.44, -76.50));
});

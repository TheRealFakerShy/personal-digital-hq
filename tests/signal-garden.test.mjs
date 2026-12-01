import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const model = {};
new Function("exports", ts.transpileModule(readFileSync("lib/signal-garden.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(model);
const { gardenWidth: W, gardenHeight: H, gardenSize: N, gardenRules, gardenSpecimens, emptyGarden, paintGarden, nextGarden, evolveGarden, specimenSetup, encodeGarden, decodeGarden, parseGardenRule, gardenRLE, parseGardenRLE, gardenCSV, gardenSVG, gardenPalettes } = model;
const life = { birth: "3", survive: "23", states: 2 };
const at = (x, y) => y * W + x;
function localPattern(points) { const cells = emptyGarden(); points.forEach(([x, y, value = 1]) => { cells[at(x, y)] = value; }); return cells; }

test("all local neighbour arrangements obey each rule, including the cooling state", () => {
  const neighbours = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]];
  for (const rule of [...gardenRules, { birth: "08", survive: "014", states: 3 }]) {
    for (let mask = 0; mask < 256; mask++) for (let centre = 0; centre < rule.states; centre++) {
      const cells = emptyGarden(); let count = 0;
      neighbours.forEach(([dx, dy], bit) => { if (mask & (1 << bit)) { cells[at(20 + dx, 15 + dy)] = 1; count++; } });
      cells[at(20, 15)] = centre;
      const expected = centre === 2 ? 0 : centre === 0 ? Number(rule.birth.includes(String(count))) : rule.survive.includes(String(count)) ? 1 : rule.states === 3 ? 2 : 0;
      assert.equal(nextGarden(cells, rule, false)[at(20, 15)], expected, `${rule.birth}/${rule.survive}, ${mask}, ${centre}`);
    }
  }
});

test("a block stays still, a blinker repeats after two generations and a pulsar after three", () => {
  const block = localPattern([[20, 15], [21, 15], [20, 16], [21, 16]]);
  assert.deepEqual(nextGarden(block, life, true), block);
  const blinker = localPattern([[20, 15], [21, 15], [22, 15]]);
  const vertical = localPattern([[21, 14], [21, 15], [21, 16]]);
  assert.deepEqual(nextGarden(blinker, life, true), vertical);
  assert.deepEqual(nextGarden(vertical, life, true), blinker);
  const pulse = specimenSetup(1), frames = evolveGarden(pulse, 3);
  assert.deepEqual(frames[3].cells, pulse.cells);
  assert.notDeepEqual(frames[1].cells, pulse.cells);
  assert.notDeepEqual(frames[2].cells, pulse.cells);
});

test("a glider translates one diagonal cell after four simultaneous updates", () => {
  const cells = localPattern([[21, 14], [22, 15], [20, 16], [21, 16], [22, 16]]);
  const expected = localPattern([[22, 15], [23, 16], [21, 17], [22, 17], [23, 17]]);
  assert.deepEqual(evolveGarden({ cells, rule: life, wrap: false }, 4)[4].cells, expected);
  assert.equal(cells.filter(Boolean).length, 5);
});

test("opposite edges connect only in wrap mode, and cooling neighbours never trigger a birth", () => {
  const cells = localPattern([[W - 1, H - 1], [0, H - 1], [W - 1, 0]]);
  assert.equal(nextGarden(cells, life, true)[0], 1);
  assert.equal(nextGarden(cells, life, false)[0], 0);
  const brain = gardenRules[3], firing = localPattern([[19, 15], [21, 15]]);
  assert.equal(nextGarden(firing, brain, false)[at(20, 15)], 1);
  firing[at(21, 15)] = 2;
  const next = nextGarden(firing, brain, false);
  assert.equal(next[at(20, 15)], 0);
  assert.equal(next[at(19, 15)], 2);
  assert.equal(next[at(21, 15)], 0);
});

test("share codec round-trips every cell state and rejects malformed or incompatible data", () => {
  for (let i = 0; i < gardenSpecimens.length; i++) {
    const setup = specimenSetup(i);
    assert.deepEqual(decodeGarden(encodeGarden(setup)), setup);
    assert.ok(encodeGarden(setup).length < 820);
  }
  const setup = { cells: Array.from({ length: N }, (_, i) => i % 3), rule: gardenRules[3], wrap: false };
  assert.deepEqual(decodeGarden(encodeGarden(setup)).cells, setup.cells);
  const valid = encodeGarden(specimenSetup());
  for (const invalid of [null, "", valid + "0", valid.replace(/^1/, "2"), valid.slice(0, -1), valid.replace(".3.23.", ".33.23."), valid.slice(0, -2) + "ff", encodeGarden(setup).replace(".3.0.", ".2.0.")]) assert.equal(decodeGarden(invalid), null);
  assert.equal(parseGardenRule("B33/S23"), null);
  assert.deepEqual(parseGardenRule("B63/S32"), { birth: "36", survive: "23", states: 2 });
});

test("RLE preserves complete fields, centres small patterns and rejects overflow before expansion", () => {
  for (let i = 0; i < gardenSpecimens.length; i++) {
    const setup = specimenSetup(i), imported = parseGardenRLE(gardenRLE(setup.cells, setup.rule));
    assert.deepEqual(imported, { cells: setup.cells, rule: setup.rule });
  }
  assert.deepEqual(parseGardenRLE(gardenRLE(emptyGarden(), life)).cells, emptyGarden());
  const imported = parseGardenRLE("#C a glider\nx = 3, y = 3, rule = B3/S23\nbo$2bo$3o!");
  assert.equal(imported.cells.filter(Boolean).length, 5);
  assert.equal(imported.cells[at(23, 14)], 1);
  for (const body of ["x = 49, y = 1\no!", "x = 3, y = 3\n999999999999999o!", "x = 3, y = 3\n4o!", "x = 3, y = 3\n3$!", "x = 3, y = 3\no!junk", "x = 3, y = 3\nB!", "x = 3, y = 3\no!!", "x = 3, y = 3\n01o!"]) assert.equal(parseGardenRLE(body), null, body);
});

test("brushes clip at edges without corrupting rows, and exports contain the displayed data", () => {
  const initial = emptyGarden(), painted = paintGarden(initial, 0, 0, ["111", "111", "111"]);
  assert.equal(painted.filter(Boolean).length, 4);
  assert.equal(initial.filter(Boolean).length, 0);
  const a = evolveGarden(specimenSetup(0)), b = evolveGarden(specimenSetup(2));
  const rows = gardenCSV(b, a).trim().split("\r\n");
  assert.equal(rows.length, 258);
  assert.equal(rows[1].split(",")[1], String(b[0].alive));
  assert.equal(rows.at(-1).split(",")[0], "256");
  const svg = gardenSVG(b[19].cells, specimenSetup(2).rule, 19, gardenPalettes[0]);
  assert.equal((svg.match(/<rect /g) ?? []).length, b[19].alive + b[19].cooling + 1);
  assert.match(svg, /generation 19/);
});

test("static pages, discovery and dataset cover both language editions", () => {
  for (const prefix of ["", "zh/"]) {
    const html = readFileSync(`out/${prefix}life/signal-garden.html`, "utf8");
    assert.match(html, /id="garden-specimens"/);
    assert.match(html, /id="garden-console"/);
    assert.doesNotMatch(html, /data-next-error-message/);
    for (const route of [prefix ? "out/zh.html" : "out/index.html", `out/${prefix}explore.html`, `out/${prefix}life.html`, `out/${prefix}gaming.html`]) assert.match(readFileSync(route, "utf8"), /id="signal-garden-feature"/);
  }
  const data = JSON.parse(readFileSync("out/api/signal-garden.json", "utf8"));
  assert.equal(data.specimens.length, 6);
  data.specimens.forEach(item => { assert.equal(item.cells.length, N); assert.equal(item.population.length, 65); });
  assert.match(readFileSync("out/sitemap.xml", "utf8"), /\/zh\/life\/signal-garden/);
});

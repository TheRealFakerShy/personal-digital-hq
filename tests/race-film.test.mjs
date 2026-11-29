import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import test from "node:test";
import ts from "typescript";

function load(path) {
  if (path.endsWith(".json")) return JSON.parse(readFileSync(path, "utf8"));
  const { outputText } = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  });
  const exports = {};
  new Function("exports", "require", outputText)(exports, specifier => load(resolve(dirname(path), specifier + (specifier.endsWith(".json") ? "" : ".ts"))));
  return exports;
}

const { defaultFilmView, encodeFilmView, filmCases, filmCsv, filmHref, filmIds, filmPair, filmRaces, parseFilmView } = load("lib/race-film.ts");

test("the three snapshots are complete through the recorded race distance", () => {
  assert.deepEqual(filmIds.map(id => {
    const { drivers, pits, laps } = filmRaces[id];
    for (const rows of laps) {
      assert.equal(new Set(rows.map(row => row[0])).size, rows.length);
      assert.equal(new Set(rows.map(row => row[1])).size, rows.length);
      assert.ok(rows.every(([number, rank, ms]) => drivers.some(driver => driver.number === number) && rank > 0 && ms > 0));
    }
    assert.equal(Math.max(...drivers.map(driver => driver.completed)), laps.length);
    assert.ok(filmCases[id].chapters.every(chapter => laps[chapter.lap - 1]?.length));
    return [laps.length, drivers.length, laps.reduce((total, row) => total + row.length, 0), pits.length];
  }), [[70, 20, 1358, 24], [62, 20, 1084, 25], [52, 20, 960, 45]]);
});

test("the timing line preserves the distinction between lap-48 stop and lap-49 measured loss", () => {
  const race = filmRaces["hungary-2019"];
  const pair = filmPair(race, 44, 33);
  assert.equal(pair[47].gap, -3138);
  assert.equal(pair[48].gap, -19231);
  assert.equal(pair[48].gap - pair[47].gap, pair[48].paceDelta);
  assert.equal(pair[69].gap, 17796);
  assert.ok(race.pits.some(([number, lap, stop]) => number === 44 && lap === 48 && stop === 2));
  const reversed = filmPair(race, 33, 44);
  assert.deepEqual(reversed.map(row => row.gap), pair.map(row => -row.gap));
});

test("the race comparison and CSV keep missing timing blank after a driver retires", () => {
  const race = filmRaces["singapore-2023"];
  const view = { ...defaultFilmView("singapore-2023"), a: 63 };
  const pair = filmPair(race, view.a, view.b);
  assert.ok(pair[60].a);
  assert.equal(pair[61].a, null);
  assert.equal(pair[61].gap, null);
  const csv = filmCsv(race, view).trim().split("\r\n").map(row => row.split(","));
  assert.equal(csv.length, 63);
  assert.ok(csv.every(row => row.length === csv[0].length));
  assert.equal(csv[62][9], "");
  assert.equal(csv[62][13], "CC BY-NC-SA 4.0");
});

test("share links validate track, driver, lap and schema before restoring a view", () => {
  for (const id of filmIds) {
    const view = defaultFilmView(id);
    assert.deepEqual(parseFilmView(encodeFilmView(view)), view);
    assert.equal(filmHref(view, "zh", "embed"), `/zh/formula-1/race-film/embed?film=${encodeFilmView(view)}`);
  }
  for (const value of ["1.__proto__.20.44.4.rank", "1.hungary-2019.71.44.33.gap", "1.hungary-2019.11.44.44.gap", "1.britain-2024.0.1.44.pace", "1.singapore-2023.40.99.55.rank", "2.hungary-2019.48.44.33.gap"]) {
    assert.equal(parseFilmView(value), null);
  }
});

test("every archive JSON, share destination and compact player has a static export", async () => {
  for (const id of filmIds) {
    const data = JSON.parse(await readFile(`out/api/race-film/${id}.json`, "utf8"));
    assert.equal(data.version, 1);
    assert.deepEqual(data.race, filmRaces[id]);
    assert.equal(data.source.license, "CC BY-NC-SA 4.0");
  }
  for (const prefix of ["", "/zh"]) {
    const html = await readFile(`out${prefix}/formula-1/race-film.html`, "utf8");
    assert.ok(html.includes(`href="${prefix}/life/notes/two-clocks-at-the-timing-line"`));
    for (const id of filmIds) assert.ok(html.includes(`href="/api/race-film/${id}.json"`));
    const embed = await readFile(`out${prefix}/formula-1/race-film/embed.html`, "utf8");
    assert.match(embed, /id="film-console"/);
    assert.match(embed, /<meta name="robots" content="noindex, follow"/);
  }
});

import assert from "node:assert/strict";
import { readFile, readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";
import { promisify } from "node:util";

const loaded = new Map();
function load(name) {
  const path = "lib/" + name.replace(/^\.\//, "") + ".ts";
  if (loaded.has(path)) return loaded.get(path);
  const { outputText } = ts.transpileModule(readFileSync(path, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const exports = {};
  loaded.set(path, exports);
  new Function("exports", "require", outputText)(exports, load);
  return exports;
}

const { departureMinute, signalLength, signalNotePaths } = load("last-signal");
const { signalEndings, signalScenes } = load("last-signal-story");
const { crossingStatus, decodeSignalRoute, encodeSignalRoute, evaluateSignalRoute, parseSignalSave, serializeSignalSave, signalSampleRoute, signalStages } = load("last-signal-model");
const read = promisify(readFile);

const completed = {
  crossing: "1.000010000000",
  relay: "1.000010000001",
  dark: "1.000010000002",
  record: "1.000010000012",
  shelter: "1.000010000022",
};

test("early choices open the jetty, alter later options and change the radio scene", () => {
  const at = code => evaluateSignalRoute(decodeSignalRoute(code));
  assert.equal(at("1.00").scene, "deckhand");
  assert.equal(at("1.10").scene, "hall");
  assert.equal(at("1.00001").scene, "lamp");
  assert.equal(at("1.10021").scene, "chart");
  assert.equal(at("1.0000100").scene, "carrier");
  assert.equal(at("1.1212122").scene, "cable");
  assert.equal(decodeSignalRoute("1.00000"), null);
  assert.equal(at("1.10020").state.flags.includes("names"), true);
  assert.ok(at("1.10020").state.minutes < at("1.10021").state.minutes);
});

test("the departure cutoff is reachable, and it can close an otherwise available crossing", () => {
  const exact = evaluateSignalRoute(decodeSignalRoute("1.000010100210"));
  assert.equal(exact.state.minutes, departureMinute);
  assert.ok(Object.values(crossingStatus(exact.state)).every(Boolean));
  assert.equal(exact.ending, "crossing");

  const late = evaluateSignalRoute(decodeSignalRoute("1.000110000210"));
  assert.equal(late.state.minutes, departureMinute + 1);
  assert.deepEqual(Object.entries(crossingStatus(late.state)).filter(([, met]) => !met), [["window", false]]);
  assert.equal(late.ending, "record");
});

test("all five endings are reachable and only genuine versions and branch choices round-trip", () => {
  assert.deepEqual(Object.keys(completed).sort(), Object.keys(signalEndings).sort());
  const endings = {};
  for (const [ending, encoded] of Object.entries(completed)) {
    const route = decodeSignalRoute(encoded);
    const run = evaluateSignalRoute(route);
    assert.equal(run.ending, ending);
    assert.equal(run.steps.length, signalLength);
    assert.equal(encodeSignalRoute(route), encoded);
    endings[ending] = route;
  }
  for (const invalid of ["2.12", "1.01x", "1.0000100000000", "{…}", null]) assert.equal(decodeSignalRoute(invalid), null);
  const valid = { route: endings.relay, endings };
  assert.deepEqual(parseSignalSave(serializeSignalSave(valid)), valid);
  assert.deepEqual(parseSignalSave(JSON.stringify({ version: 1, route: "1.invalid", endings: { dark: completed.shelter, relay: completed.relay } })), { route: [], endings: { relay: endings.relay } });
});

test("both story editions, the complete sample, writing notes and a same-origin dataset export", async () => {
  const api = JSON.parse(await read("out/api/last-signal.json", "utf8"));
  assert.equal(api.version, 1);
  assert.deepEqual(api.stages, signalStages);
  assert.deepEqual(api.scenes, signalScenes);
  assert.deepEqual(api.endings, signalEndings);
  assert.equal(api.sampleRoute, encodeSignalRoute(signalSampleRoute));
  for (const locale of ["en", "zh"]) {
    const localePrefix = locale === "zh" ? "/zh" : "";
    const html = await read(`out${localePrefix}/explore/last-signal.html`, "utf8");
    assert.match(html, /id="last-signal-reader"/);
    assert.match(html, /id="last-signal-endings"/);
    assert.match(html, /href="\/api\/last-signal.json"/);
    assert.ok(html.includes(signalEndings.shelter.title[locale]));
    for (const note of signalNotePaths) {
      assert.ok(html.includes(`href="${localePrefix}${note}"`));
      assert.match(await read(`out${localePrefix}${note}.html`, "utf8"), /\/explore\/last-signal#/);
    }
  }
});

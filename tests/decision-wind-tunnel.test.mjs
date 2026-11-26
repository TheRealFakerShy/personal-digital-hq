import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile("lib/decision-wind-tunnel.ts", "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
const model = {};
new Function("exports", compiled.outputText)(model);
const { balanced, decodeWindSetup, encodeWindSetup, rankedOptions, switchToward, weightsAt, windStudies } = model;

test("priority geometry reaches each vertex and partitions every sample into 100 points", () => {
  assert.deepEqual(weightsAt(.5, 0), [100, 0, 0]);
  assert.deepEqual(weightsAt(0, 1), [0, 100, 0]);
  assert.deepEqual(weightsAt(1, 1), [0, 0, 100]);
  for (let y = -.1; y <= 1.12; y += .02) for (let x = -.1; x <= 1.12; x += .02) {
    const weights = weightsAt(x, y);
    assert.equal(weights.reduce((sum, weight) => sum + weight, 0), 100);
    assert.ok(weights.every(weight => Number.isInteger(weight) && weight >= 0));
  }
});

test("ranking conserves exact ties and identifies weak dominance", () => {
  const sample = [[100, 10, 20], [80, 80, 80], [70, 70, 80], [40, 40, 40]];
  assert.deepEqual(rankedOptions(sample, [0, 0, 100]).slice(0, 2).map(row => [row.index, row.points, row.dominated]), [[1, 8000, false], [2, 8000, true]]);
  assert.equal(rankedOptions(sample, [100, 0, 0])[0].index, 0);
});

test("each reported switch ties the current lead and no other option leads at the crossing", () => {
  for (const study of windStudies) {
    const scores = study.options.map(option => option.scores);
    for (let a = 0; a <= 100; a += 10) for (let b = 0; b <= 100 - a; b += 10) {
      const weights = [a, b, 100 - a - b];
      const [leader] = rankedOptions(scores, weights);
      for (let axis = 0; axis < 3; axis++) {
        const crossing = switchToward(scores, weights, axis);
        if (!crossing) {
          assert.equal(rankedOptions(scores, [0, 1, 2].map(index => index === axis ? 100 : 0))[0].points, scores[leader.index][axis] * 100);
          continue;
        }
        const at = weights.map((weight, index) => weight * (1 - crossing.progress) + (index === axis ? 100 * crossing.progress : 0));
        const points = scores.map(row => row.reduce((sum, score, index) => sum + score * at[index], 0));
        assert.ok(Math.abs(at[axis] - crossing.weight) < 1e-8);
        assert.ok(Math.abs(points[leader.index] - points[crossing.index]) < 1e-8);
        assert.ok(Math.abs(points[leader.index] - Math.max(...points)) < 1e-8);
      }
    }
  }
});

test("share payloads round-trip and reject missing, oversized or invalid inputs", () => {
  for (const study of windStudies) {
    const setup = { study: study.id, weights: balanced, scores: study.options.map(option => option.scores) };
    assert.deepEqual(decodeWindSetup(encodeWindSetup(setup)), setup);
    assert.equal(decodeWindSetup(encodeWindSetup({ ...setup, weights: [33, 33, 33] })), null);
    assert.equal(decodeWindSetup(encodeWindSetup({ ...setup, scores: [[200, 50, 40], ...setup.scores.slice(1)] })), null);
  }
  for (const hash of ["", "#wind=unknown", "#wind=%", "#wind=" + "x".repeat(700)]) assert.equal(decodeWindSetup(hash), null);
});

test("the static data export contains all studies and links to both language editions", async () => {
  const api = JSON.parse(await readFile("out/api/decision-wind-tunnel.json", "utf8"));
  assert.equal(api.version, 1);
  assert.deepEqual(api.studies, windStudies);
  for (const prefix of ["", "zh/"]) {
    const html = await readFile("out/" + prefix + "explore/decision-wind-tunnel.html", "utf8");
    assert.match(html, /id="wind-study-title"/);
    assert.match(html, /href="\/api\/decision-wind-tunnel.json"/);
  }
});

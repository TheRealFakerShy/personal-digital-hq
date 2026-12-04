import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const model = {};
new Function("exports", ts.transpileModule(readFileSync("lib/echo-atlas.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(model);
const { generateEchoChart, echoExpeditions, echoWidth: W, echoHeight: H, echoSize: N, echoRouteActions, echoReplay, echoRoute, echoStep, initialEchoState, echoScore, encodeEcho, decodeEcho, echoDailySeed, echoCSV, echoSVG } = model;

// Independent search on the combined position/collected-signal state space.
function independentMinimum(chart) {
  const queue = [[chart.start, 0, 0]], visited = new Set([chart.start + ":0"]);
  for (let i = 0; i < queue.length; i++) {
    const [point, mask, distance] = queue[i];
    if (point === chart.exit && mask === 7) return distance;
    const x = point % W, y = Math.floor(point / W);
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
      const next = ny * W + nx; if (!chart.channels[next]) continue;
      const target = chart.beacons.indexOf(next), found = target < 0 ? mask : mask | (1 << target), key = next + ":" + found;
      if (!visited.has(key)) { visited.add(key); queue.push([next, found, distance + 1]); }
    }
  }
  return null;
}
test("six expeditions and 64 generated charts are deterministic, connected and exactly solvable", () => {
  for (const seed of [...echoExpeditions.map(item => item.seed), ...Array.from({ length: 64 }, (_, i) => "oracle-" + i)]) {
    const chart = generateEchoChart(seed);
    assert.deepEqual(generateEchoChart(seed), chart);
    assert.equal(chart.channels.length, N);
    assert.equal(new Set([chart.start, chart.exit, ...chart.beacons]).size, 5);
    chart.channels.forEach((open, point) => { if (open) assert.ok(echoRoute(chart, chart.start, point)); });
    for (let i = 0; i < N; i++) if (i % W === 0 || i % W === W - 1 || i < W || i >= N - W) assert.equal(chart.channels[i], false);
    assert.equal(chart.reference.length - 1, independentMinimum(chart));
    const actions = echoRouteActions(chart.reference).join(""), frames = echoReplay(chart, actions);
    assert.ok(frames.at(-1).won);
    assert.equal(frames.at(-1).fuel, 36);
    assert.equal(echoScore(chart, frames.at(-1)), 1000);
  }
});
test("sonar has a bounded diamond footprint, consumes resources, and cannot reveal future frames", () => {
  const chart = generateEchoChart("footprint"), initial = initialEchoState(chart), before = [...initial.seen];
  const result = echoStep(chart, initial, "P");
  assert.equal(result.accepted, true);
  assert.deepEqual(initial.seen, before);
  assert.equal(result.state.fuel, initial.fuel - 2);
  assert.equal(result.state.charges, 5);
  for (let i = 0; i < N; i++) {
    const distance = Math.abs(i % W - initial.position % W) + Math.abs(Math.floor(i / W) - Math.floor(initial.position / W));
    assert.equal(result.state.seen[i], distance <= 4);
  }
  const frames = echoReplay(chart, "PPPPPP");
  assert.equal(frames.at(-1).charges, 0);
  assert.equal(echoStep(chart, frames.at(-1), "P").accepted, false);
  assert.equal(echoReplay(chart, "PPPPPPP"), null);
  assert.deepEqual(frames[0].seen, before);
});
test("rescue preserves charted information and signals while resetting supplies, and completion is terminal", () => {
  const chart = generateEchoChart("rescue-test"), frames = echoReplay(chart, echoRouteActions(chart.reference).join(""));
  const part = frames.find(frame => frame.found > 0 && !frame.won);
  const rescued = echoStep(chart, part, "R");
  assert.equal(rescued.state.position, chart.start);
  assert.equal(rescued.state.fuel, chart.fuel);
  assert.equal(rescued.state.charges, 6);
  assert.equal(rescued.state.found, part.found);
  assert.deepEqual(rescued.state.seen, part.seen);
  assert.equal(rescued.state.rescues, 1);
  assert.equal(echoStep(chart, frames.at(-1), "R").reason, "won");
  assert.equal(echoStep(chart, { ...part, fuel: 0 }, "P").reason, "fuel");
  assert.equal(echoStep(chart, initialEchoState(chart), "N").reason, "reef");
  assert.equal(echoScore(chart, { ...frames.at(-1), moves: frames.at(-1).moves + 8, pulses: 2, rescues: 1 }), 844);
});
test("charted route planning never crosses fog and all returned route steps are adjacent", () => {
  const chart = generateEchoChart("planner"), state = initialEchoState(chart);
  assert.equal(echoRoute(chart, state.position, chart.beacons[0], state.seen), null);
  const route = echoRoute(chart, chart.start, chart.exit);
  route.slice(1).forEach((point, i) => assert.equal(Math.abs(point % W - route[i] % W) + Math.abs(Math.floor(point / W) - Math.floor(route[i] / W)), 1));
  const hidden = Array(N).fill(false); hidden[chart.start] = true;
  assert.equal(echoRoute(chart, chart.start, chart.exit, hidden), null);
});
test("voyage codes are bounded, replay rejects illegal moves, and UTC daily seeds are stable", () => {
  const chart = generateEchoChart("codec"), voyage = { seed: chart.seed, actions: echoRouteActions(chart.reference).join("") };
  assert.deepEqual(decodeEcho(encodeEcho(voyage)), voyage);
  assert.deepEqual(decodeEcho("1.codec.x"), { seed: "codec", actions: "" });
  for (const invalid of [null, "", "2.codec.x", "1.bad seed.x", "1.x.y", "1.x.N$", "1." + "a".repeat(33) + ".x", "1.x." + "N".repeat(1001)]) assert.equal(decodeEcho(invalid), null);
  assert.equal(echoReplay(chart, "N"), null);
  assert.equal(echoDailySeed(new Date("2026-12-04T23:59:00Z")), "day-2026-12-04");
  assert.equal(echoDailySeed(new Date("2026-12-05T00:00:00Z")), "day-2026-12-05");
});
test("CSV covers every action and SVG hides uncharted terrain until the voyage is complete", () => {
  const chart = generateEchoChart("exports"), actions = echoRouteActions(chart.reference).join(""), frames = echoReplay(chart, actions);
  const lines = echoCSV(frames, actions).trim().split("\r\n");
  assert.equal(lines.length, actions.length + 2);
  assert.equal(lines.at(-1).split(",").at(-1), "true");
  const initial = echoSVG(chart, frames[0]);
  assert.doesNotMatch(initial, /fill="#ffca7e"/);
  assert.match(initial, /SURVEY IN PROGRESS/);
  const finished = echoSVG(chart, frames.at(-1), frames.map(frame => frame.position));
  assert.match(finished, /VOYAGE COMPLETE/);
  assert.equal((finished.match(/fill="#c4f3d0"/g) ?? []).length, 3);
});
test("both exported editions have complete reading, discovery, metadata and the genuine seed API", () => {
  for (const prefix of ["", "zh/"]) {
    const html = readFileSync(`out/${prefix}gaming/echo-atlas.html`, "utf8");
    assert.match(html, /id="echo-console"/); assert.match(html, /id="echo-expeditions"/); assert.match(html, /id="echo-rules-title"/);
    assert.match(html, /images\/og\/echo-atlas-/);
    assert.match(html, /life\/notes\/as-the-chart-lights-up/);
    const note = readFileSync(`out/${prefix}life/notes/as-the-chart-lights-up.html`, "utf8");
    assert.match(note, /gaming\/echo-atlas/);
    const feed = JSON.parse(readFileSync(`out/${prefix}feed.json`, "utf8"));
    assert.ok(feed.items.some(item => item.url.endsWith("/life/notes/as-the-chart-lights-up")));
    for (const route of [prefix ? "out/zh.html" : "out/index.html", `out/${prefix}explore.html`, `out/${prefix}life.html`, `out/${prefix}gaming.html`]) assert.match(readFileSync(route, "utf8"), /id="echo-atlas-feature"/);
  }
  const api = JSON.parse(readFileSync("out/api/echo-atlas.json", "utf8"));
  assert.equal(api.version, 1); assert.equal(api.expeditions.length, 6);
  for (const expedition of api.expeditions) assert.equal(expedition.chart.reference.length - 1, independentMinimum(expedition.chart));
});

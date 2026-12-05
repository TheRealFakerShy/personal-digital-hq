import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const model = {};
new Function("exports", ts.transpileModule(readFileSync("lib/photon-relay.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(model);
const { photonChapters, tracePhoton, photonSolutions, nearestPhoton, photonStart, photonMask, turnPhoton, paintPhoton, encodePhoton, decodePhoton, validPhotonBoard, seededPhoton, photonDaily, photonCSV, photonSVG, photonBoardKey } = model;

// An independent recursive ray oracle uses coordinate vectors and reflection matrices,
// rather than the production queue, integer direction XORs and graph pass.
function oracle(board, mask) {
  const pieces = new Map(board.pieces.map((p, i) => [p.at, { ...p, backslash: !!(mask & 2 ** i) }])), targets = new Set(board.targets), stops = new Set([...board.walls, ...board.sources.map(s => s.at)]), active = new Set(), finished = new Set(), lit = new Set(); let loop = false;
  function walk(x, y, dx, dy) {
    x += dx; y += dy; if (x < 0 || x >= 8 || y < 0 || y >= 8) return;
    const at = y * 8 + x, state = [x, y, dx, dy].join(":");
    if (active.has(state)) { loop = true; return; } if (finished.has(state)) return;
    active.add(state);
    if (targets.has(at)) lit.add(at);
    else if (!stops.has(at)) {
      const p = pieces.get(at);
      if (!p) walk(x, y, dx, dy);
      else { if (p.split) walk(x, y, dx, dy); if (p.backslash) walk(x, y, dy, dx); else walk(x, y, -dy, -dx); }
    }
    active.delete(state); finished.add(state);
  }
  const directions = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  for (const s of board.sources) walk(s.at % 8, Math.floor(s.at / 8), ...directions[s.dir]);
  return { lit: board.targets.filter(at => lit.has(at)), loop, complete: !!board.targets.length && !!board.sources.length && lit.size === board.targets.length };
}
function shortest(board, start) {
  const queue = [[start, 0]], seen = new Set([start]);
  for (let i = 0; i < queue.length; i++) {
    const [mask, distance] = queue[i]; if (oracle(board, mask).complete) return distance;
    for (let bit = 0; bit < board.pieces.length; bit++) { const next = mask ^ 2 ** bit; if (!seen.has(next)) { seen.add(next); queue.push([next, distance + 1]); } }
  } return null;
}

test("every authored orientation matches an independent ray oracle, including true loops", () => {
  const minima = [1, 2, 4, 1, 2, 1, 4, 5], counts = [1, 1, 1, 2, 1, 8, 1, 2];
  photonChapters.forEach((chapter, i) => {
    const b = chapter.board; assert.ok(validPhotonBoard(b)); assert.equal(tracePhoton(b).complete, false);
    const independentlyWon = [];
    for (let mask = 0; mask < 2 ** b.pieces.length; mask++) {
      const expected = oracle(b, mask), actual = tracePhoton(b, mask);
      assert.deepEqual(actual.lit, expected.lit); assert.equal(actual.complete, expected.complete); assert.equal(actual.loop, expected.loop); assert.ok(actual.visited <= 256);
      if (expected.complete) independentlyWon.push(mask);
    }
    const wins = photonSolutions(b); assert.deepEqual(wins, independentlyWon); assert.equal(wins.length, counts[i]);
    assert.equal(nearestPhoton(wins, b.initial).distance, minima[i]); assert.equal(shortest(b, b.initial), minima[i]);
  });
  assert.equal(tracePhoton(photonChapters[5].board).loop, true);
});

test("merged rays are distinct from cycles and receivers and source cells absorb beams", () => {
  const b = { pieces: [{ at: 27, split: true }], sources: [{ at: 24, dir: 1 }, { at: 59, dir: 0 }], targets: [3, 31], walls: [], initial: 0 };
  const trace = tracePhoton(b); assert.ok(trace.complete); assert.equal(trace.loop, false); assert.deepEqual(trace.lit, oracle(b, 0).lit);
  const stopped = { pieces: [], sources: [{ at: 24, dir: 1 }], targets: [27, 31], walls: [], initial: 0 };
  assert.deepEqual(tracePhoton(stopped).lit, [27]);
  assert.deepEqual(tracePhoton({ ...stopped, targets: [31], sources: [{ at: 24, dir: 1 }, { at: 27, dir: 0 }] }).lit, []);
});

test("hints agree with independent breadth-first minimum-turn distances from every campaign state", () => {
  for (const { board } of photonChapters) {
    const wins = photonSolutions(board);
    for (let mask = 0; mask < 2 ** board.pieces.length; mask++) {
      const hint = nearestPhoton(wins, mask); assert.equal(hint.distance, shortest(board, mask));
      assert.equal(hint.turns.length, hint.distance);
      let current = mask; for (const bit of hint.turns) current ^= 2 ** bit;
      assert.equal(current, hint.mask); assert.equal(oracle(board, current).complete, true);
    }
  }
  assert.equal(nearestPhoton([], 0), null);
});

test("daily and custom seeds are reproducible, initially unsolved and independently solvable", () => {
  const signatures = new Set();
  for (const seed of ["light-in-transit", "day-2026-12-05", ...Array.from({ length: 64 }, (_, i) => `relay-${i}`)]) {
    const b = seededPhoton(seed); assert.deepEqual(seededPhoton(seed), b); assert.ok(validPhotonBoard(b)); assert.equal(tracePhoton(b).complete, false);
    const wins = photonSolutions(b); assert.ok(wins.length > 0); assert.ok(wins.every(mask => oracle(b, mask).complete));
    for (const mask of [0, 37, 128, 255]) { const actual = tracePhoton(b, mask), expected = oracle(b, mask); assert.deepEqual(actual.lit, expected.lit); assert.equal(actual.loop, expected.loop); }
    signatures.add(photonBoardKey(b));
  }
  assert.ok(signatures.size > 60);
  assert.equal(photonDaily(new Date("2026-12-05T23:59:59Z")), "day-2026-12-05"); assert.equal(photonDaily(new Date("2026-12-06T00:00:00Z")), "day-2026-12-06");
  for (const seed of ["", "UPPER", "spaces here", "a".repeat(25)]) assert.throws(() => seededPhoton(seed));
});

test("layout editing preserves unaffected orientation bits, rejects capacity overflow and keeps drafts", () => {
  const original = { pieces: [{ at: 10, split: false }, { at: 20, split: true }, { at: 30, split: false }], walls: [], sources: [{ at: 0, dir: 1 }], targets: [7], initial: 5 };
  const erased = paintPhoton(original, 20, "erase"); assert.equal(erased.initial, 3); assert.deepEqual(erased.pieces.map(p => p.at), [10, 30]); assert.equal(original.pieces.length, 3);
  const replacement = paintPhoton(original, 10, "splitter"); assert.equal(replacement.initial, 2); assert.deepEqual(replacement.pieces.map(p => p.at), [20, 30, 10]); assert.equal(replacement.pieces.at(-1).split, true);
  const full = { ...original, pieces: Array.from({ length: 10 }, (_, i) => ({ at: i + 8, split: false })), initial: 1023 }; assert.equal(paintPhoton(full, 40, "mirror"), null);
  const empty = { pieces: [], sources: [], targets: [], walls: [], initial: 0 }; assert.ok(validPhotonBoard(empty)); assert.deepEqual(photonSolutions(empty), []); assert.deepEqual(decodePhoton(encodePhoton(photonStart(empty))), photonStart(empty));
  assert.equal(paintPhoton(empty, 64, "target"), null); assert.equal(paintPhoton(empty, 20, "invalid"), null);
});

test("turn history branches, replays and enforces its bound without changing earlier boards", () => {
  const initial = photonStart(photonChapters[1].board), a = turnPhoton(initial, 0), b = turnPhoton(a, 1), c = turnPhoton(b, 0);
  assert.equal(c.turns, "010"); assert.equal(photonMask(c), 1); assert.equal(photonMask(c, 1), 2); assert.equal(photonMask(initial), 3);
  const branch = turnPhoton({ ...c, frame: 1 }, 0); assert.equal(branch.turns, "00"); assert.equal(branch.frame, 2); assert.equal(photonMask(branch), 3);
  const full = { ...initial, turns: "0".repeat(200), frame: 200 }; assert.throws(() => turnPhoton(full, 0)); assert.equal(turnPhoton({ ...full, frame: 199 }, 1).turns.length, 200);
});

test("versioned codes reject malformed boards, oversized logs, invalid frames and unsupported fields", () => {
  const session = { ...photonStart(photonChapters[6].board), turns: "0312", frame: 2, helped: true }, code = encodePhoton(session);
  assert.deepEqual(decodePhoton(code), session);
  const bad = [null, "", "x".repeat(1801), code + "x"];
  const mutate = fn => { const v = JSON.parse(code); fn(v); bad.push(JSON.stringify(v)); };
  mutate(v => { v[0] = 2; }); mutate(v => v.push(0)); mutate(v => { v[1][0][1] = 2; }); mutate(v => { v[1][1][0] = v[1][0][0]; }); mutate(v => { v[5] = 16; }); mutate(v => { v[6] = "9"; }); mutate(v => { v[6] = "0".repeat(201); }); mutate(v => { v[7] = 5; }); mutate(v => { v[8] = true; }); mutate(v => { v[3][0][1] = -1; });
  for (const value of bad) assert.equal(decodePhoton(value), null);
});

test("CSV replays every orientation and image exports use the selected board without mutating it", () => {
  const session = { ...photonStart(photonChapters[2].board), turns: "0123", frame: 2, helped: false }, before = encodePhoton(session), rows = photonCSV(session).trim().split("\n"); assert.equal(rows.length, 6);
  rows.slice(1).forEach((row, frame) => { const values = row.split(","), mask = photonMask(session, frame), trace = oracle(session.board, mask); assert.equal(Number(values[0]), frame); assert.equal(Number(values[2]), mask); assert.equal(Number(values[3]), trace.lit.length); assert.equal(Number(values[5]), +trace.loop); assert.equal(Number(values[6]), +trace.complete); });
  const svg = photonSVG(session.board, photonMask(session)); assert.match(svg, /width="640" height="800"/); assert.doesNotMatch(svg, /NaN|Infinity|undefined/); assert.equal(encodePhoton(session), before);
});

test("production pages include bilingual play, the new note, feeds, discovery and genuine references", () => {
  for (const prefix of ["", "zh/"]) {
    const html = readFileSync(`out/${prefix}gaming/photon-relay.html`, "utf8"); assert.match(html, /id="photon-console"/); assert.match(html, /id="photon-chapters"/); assert.match(html, /life\/notes\/one-turn-further/);
    assert.match(readFileSync(`out/${prefix}life/notes/one-turn-further.html`, "utf8"), /gaming\/photon-relay/);
    assert.ok(JSON.parse(readFileSync(`out/${prefix}feed.json`, "utf8")).items.some(note => note.url.endsWith("/life/notes/one-turn-further")));
    for (const path of [prefix ? "out/zh.html" : "out/index.html", `out/${prefix}explore.html`, `out/${prefix}life.html`, `out/${prefix}gaming.html`]) assert.match(readFileSync(path, "utf8"), /id="photon-relay-feature"/);
  }
  const api = JSON.parse(readFileSync("out/api/photon-relay.json", "utf8")); assert.equal(api.puzzles.length, 8); api.puzzles.forEach((p, i) => { assert.equal(p.minimumTurns, shortest(photonChapters[i].board, p.board.initial)); assert.equal(p.winningArrangements, photonSolutions(p.board).length); });
});

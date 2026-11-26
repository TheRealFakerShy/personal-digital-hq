import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = await readFile("lib/parallel-stories.ts", "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } });
const model = {};
new Function("exports", compiled.outputText)(model);
const { beatPosition, firstPair, pairStops, pairs, parallelHash, readParallelHash, selectedBeat, stories, storyProgress } = model;

test("every storyboard has four ordered scenes with a shared centre on its turning point", () => {
  assert.equal(Object.keys(stories).length, 8);
  for (const story of Object.values(stories)) {
    assert.equal(story.beats.length, 4);
    assert.equal(story.beats[0].at, 0);
    assert.deepEqual(story.beats.map(beat => beat.at), [...new Set(story.beats.map(beat => beat.at))].sort((a, b) => a - b));
    assert.equal(storyProgress(story, 0, "turn"), 0);
    assert.equal(storyProgress(story, 50, "turn"), story.turn);
    assert.equal(storyProgress(story, 100, "turn"), 100);
    for (const mode of ["turn", "pace"]) {
      story.beats.forEach((beat, index) => {
        const stop = beatPosition(story, beat.at, mode);
        assert.equal(selectedBeat(story, stop, mode), index);
        if (stop > 0) assert.equal(selectedBeat(story, stop - 1, mode), index - 1);
      });
    }
  }
});

test("every distinct pair plays in chronological order with no duplicate stops", () => {
  for (const left of Object.keys(stories)) for (const right of Object.keys(stories)) {
    if (left === right) continue;
    for (const mode of ["turn", "pace"]) {
      const route = { left, right, mode, progress: 0 };
      const stops = pairStops(route);
      assert.equal(stops[0], 0);
      assert.equal(stops.at(-1), 100);
      assert.ok(stops.slice(1).every((stop, index) => stop > stops[index]));
      for (const id of [left, right]) for (const beat of stories[id].beats) {
        assert.ok(stops.includes(beatPosition(stories[id], beat.at, mode)));
      }
    }
  }
});

test("share links are stable and reject invalid stories, duplicate screens and out-of-range progress", () => {
  for (const pair of pairs) for (const progress of [0, 27, 50, 100]) for (const mode of ["turn", "pace"]) {
    const state = { left: pair.left, right: pair.right, mode, progress };
    assert.deepEqual(readParallelHash(parallelHash(state)), state);
  }
  assert.deepEqual(readParallelHash(parallelHash(firstPair)), firstPair);
  for (const hash of ["", "#pair=kopi.kopi.turn.50", "#pair=unknown.kopi.turn.0", "#pair=pit.fish.turn.101", "#pair=pit.kopi.fast.30", "#pair=pit.kopi.turn.-1", "#pair=pit.kopi.turn.1000"]) {
    assert.equal(readParallelHash(hash), null);
  }
});

test("both static pages expose all storyboards and their downloadable bilingual data", async () => {
  const data = JSON.parse(await readFile("out/api/parallel-stories.json", "utf8"));
  assert.equal(data.version, 1);
  assert.deepEqual(data.stories, JSON.parse(JSON.stringify(stories)));
  for (const prefix of ["", "zh/"]) {
    const html = await readFile("out/" + prefix + "explore/parallel.html", "utf8");
    assert.match(html, /id="parallel-transcripts"/);
    assert.match(html, /href="\/api\/parallel-stories.json"/);
    const chapters = html.split('id="parallel-transcripts"')[1].split("</section>")[0];
    assert.equal((chapters.match(/<details>/g) ?? []).length, 8);
  }
});

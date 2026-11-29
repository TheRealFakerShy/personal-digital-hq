import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import test from "node:test";
import ts from "typescript";

const { outputText } = ts.transpileModule(readFileSync("lib/frame-studio.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const model = {};
new Function("exports", outputText)(model);

const { defaultFrameSettings, defaultRecipe, encodeFrameRecipe, frameCrop, frameOutputSize, frameRatios, framePosition, frameScenes, gradeFramePixels, parseFrameRecipe } = model;

test("all frame ratios stay inside both landscape and portrait sources at every position extreme", () => {
  for (const source of [{ width: 6000, height: 4000 }, { width: 1240, height: 2200 }, { width: 64, height: 64 }]) {
    for (const ratio of Object.keys(frameRatios)) {
      const { width, height } = frameRatios[ratio];
      for (const zoom of [100, 175, 250]) for (const x of [0, 50, 100]) for (const y of [0, 50, 100]) {
        const crop = frameCrop(source, { ...defaultFrameSettings, ratio, zoom, x, y });
        assert.ok(crop.left >= -1e-8 && crop.top >= -1e-8);
        assert.ok(crop.left + crop.width <= source.width + 1e-8 && crop.top + crop.height <= source.height + 1e-8);
        const output = frameOutputSize(crop, ratio, 2048);
        assert.equal(output.width * height, output.height * width);
        assert.ok(Math.max(output.width, output.height) <= 2048);
        assert.ok(output.width <= crop.width + 1e-8 && output.height <= crop.height + 1e-8);
      }
    }
  }
  assert.equal(framePosition(-10, 100, 50), 0);
  assert.equal(framePosition(151, 300, 50), 50);
  assert.equal(framePosition(140, 100, 50), 100);
  assert.equal(framePosition(12, 0, 61), 61);
});

test("tone processing preserves alpha, treats the neutral recipe as identity and makes silver monochrome", () => {
  const original = new Uint8ClampedArray([235, 110, 12, 162, 50, 155, 180, 64]);
  const natural = original.slice();
  gradeFramePixels(natural, defaultFrameSettings);
  assert.deepEqual(natural, original);
  const silver = original.slice();
  gradeFramePixels(silver, { ...defaultFrameSettings, tone: "noir", exposure: 6 });
  assert.deepEqual([...silver], [143, 143, 143, 162, 149, 149, 149, 64]);
  const warm = new Uint8ClampedArray([140, 140, 140, 200]);
  const cool = warm.slice();
  gradeFramePixels(warm, { ...defaultFrameSettings, tone: "print" });
  gradeFramePixels(cool, { ...defaultFrameSettings, tone: "steel" });
  assert.ok(warm[0] > warm[2] && cool[0] < cool[2]);
  assert.equal(warm[3], 200);
  assert.equal(cool[3], 200);
});

test("portable recipes keep the authored scene and settings within their bounds", () => {
  assert.deepEqual(parseFrameRecipe(encodeFrameRecipe(defaultRecipe)), defaultRecipe);
  const invalid = [
    "2.crossing.16x9.natural.100.30.50.2",
    "1.__proto__.16x9.natural.100.30.50.2",
    "1.crossing.16x9.toString.110.30.50.2",
    "1.crossing.16x9.natural.251.30.50.2",
    "1.crossing.16x9.natural.99.30.50.2",
    "1.crossing.16x9.natural.100.101.50.2",
    "1.crossing.16x9.natural.100.30.50.-36",
    "1.crossing.16x9.natural.100.30.50.3extra",
  ];
  for (const raw of invalid) assert.equal(parseFrameRecipe(raw), null);
  for (const [id, scene] of Object.entries(frameScenes)) for (const study of scene.studies) {
    const recipe = { ...study.settings, scene: id };
    assert.deepEqual(parseFrameRecipe(encodeFrameRecipe(recipe)), recipe);
  }
});

test("both static editions link all ten studied compositions, new notes, and the public API", async () => {
  const api = JSON.parse(await readFile("out/api/frame-studio.json", "utf8"));
  assert.equal(api.version, 1);
  assert.equal(Object.keys(api.scenes).length, 5);
  for (const prefix of ["", "/zh"]) {
    const page = await readFile(`out${prefix}/life/frame-studio.html`, "utf8");
    assert.match(page, /id="frame-comparison"/);
    assert.match(page, /href="\/api\/frame-studio.json"/);
    for (const [scene, item] of Object.entries(api.scenes)) {
      for (const study of item.studies) {
        assert.ok(page.includes(`href="${prefix}/life/frame-studio?frame=${study.recipe}#frame-editor"`));
        assert.equal(parseFrameRecipe(study.recipe)?.scene, scene);
      }
    }
    for (const note of ["where-the-frame-ends", "colour-after-the-crop"]) {
      assert.ok(page.includes(`href="${prefix}/life/notes/${note}"`));
      const html = await readFile(`out${prefix}/life/notes/${note}.html`, "utf8");
      assert.ok(html.includes(`href="${prefix}/life/frame-studio#frame-`));
    }
  }
});

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import ts from "typescript";

const sources = ["contour-studies", "contour-terrain", "contour-render"];
const compiled = await Promise.all(sources.map(async name => {
  const source = await readFile(new URL(`../lib/${name}.ts`, import.meta.url), "utf8");
  return ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
}));
const browser = await chromium.launch({ executablePath: process.env.CONTOUR_CHROME });
try {
  const page = await browser.newPage();
  const prints = await page.evaluate(({ sources, compiled }) => {
    const modules = new Map();
    sources.forEach((name, index) => {
      const exports = {};
      new Function("exports", "require", compiled[index])(exports, (path) => modules.get(path.slice(2)));
      modules.set(name, exports);
    });
    const { terrainStudies, inks } = modules.get("contour-studies");
    const { buildDrawing, buildField } = modules.get("contour-terrain");
    const { printMap, terrainWash } = modules.get("contour-render");
    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 346;
    return terrainStudies.map(study => {
      const drawing = buildDrawing(buildField(study, study.seed, 100), study.water, study.spacing, false);
      const palette = inks[study.ink];
      printMap(canvas, drawing, palette, terrainWash(drawing, palette), drawing.contours.length);
      return { id: study.id, data: canvas.toDataURL("image/webp", .83).split(",")[1] };
    });
  }, { sources, compiled });
  const output = new URL("../public/contour/", import.meta.url);
  await mkdir(output, { recursive: true });
  for (const { id, data } of prints) await writeFile(new URL(id + ".webp", output), Buffer.from(data, "base64"));
  process.stdout.write(`Wrote ${prints.length} contour prints.\n`);
} finally {
  await browser.close();
}

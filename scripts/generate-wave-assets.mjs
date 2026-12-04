import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import ts from "typescript";

const model = {};
new Function("exports", ts.transpileModule(await readFile("lib/wave-observatory.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(model);
await mkdir("public/images/wave-observatory", { recursive: true });
await mkdir("public/images/og", { recursive: true });
for (let i = 0; i < model.waveStudies.length; i++) {
  const study = model.waveStudies[i], scene = { ...model.initialWaveScene, recipe: model.wavePreset(i), frame: study.frame, gain: 300 };
  const engine = model.waveAt(scene.recipe, scene.frame), pixels = Buffer.alloc(model.waveWidth * model.waveHeight * 3);
  engine.current.forEach((value, index) => { const colour = engine.medium.solid[index] ? [12, 24, 37] : model.waveColour(value, scene); colour.forEach((n, channel) => { pixels[index * 3 + channel] = n; }); });
  const raster = await sharp(pixels, { raw: { width: model.waveWidth, height: model.waveHeight, channels: 3 } }).resize(960, 600, { kernel: "cubic" }).png().toBuffer();
  const svg = model.waveSVG(engine, scene).replace(/<rect x="[^"]+" y="[^"]+" width="10" height="10" fill="rgb\([^)]+\)"\/>/g, "").replace('<rect width="960" height="650" fill="#0c1825"/>', `<rect width="960" height="650" fill="#0c1825"/><image width="960" height="600" href="data:image/png;base64,${raster.toString("base64")}"/>`);
  await writeFile(`public/images/wave-observatory/${study.id}.webp`, await sharp(Buffer.from(svg)).webp({ quality: 90 }).toBuffer());
}
const field = await sharp("public/images/wave-observatory/interference.webp").resize(540, 366).png().toBuffer();
for (const locale of ["en", "zh"]) {
  const title = locale === "en" ? '<text x="65" y="270" font-size="79">Wave</text><text x="65" y="360" font-size="79">Observatory</text>' : '<text x="65" y="315" font-size="76">波场观察室</text>';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><radialGradient id="glow"><stop stop-color="#2d4c64"/><stop offset="1" stop-color="#0c1825"/></radialGradient></defs><rect width="1200" height="630" fill="url(#glow)"/><rect x="20" y="20" width="1160" height="590" rx="24" fill="none" stroke="#7891a07a"/><image x="620" y="142" width="540" height="366" href="data:image/png;base64,${field.toString("base64")}"/><g font-family="Segoe UI,Microsoft YaHei,sans-serif" fill="#e7eef3" font-weight="600"><text x="65" y="86" fill="#aad9ef" font-size="24">LJL / RONALDO LI</text>${title}<text x="65" y="436" font-size="24" fill="#bfd8e5">${locale === "en" ? "PLACE · REFLECT · FOLLOW" : "放置波源 · 观察相遇 · 追踪返回"}</text><text x="65" y="565" font-size="21">ronaldoli.com</text><text x="914" y="565" font-size="21" fill="#aad9ef">WAVE / 01</text></g></svg>`;
  await writeFile(`public/images/og/wave-observatory-${locale}.png`, await sharp(Buffer.from(svg)).png().toBuffer());
}
console.log("Wrote six actual wave-field covers and two localized social cards.");

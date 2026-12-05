import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import ts from "typescript";

const model = {};
new Function("exports", ts.transpileModule(await readFile("lib/fractal-voyage.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(model);
await mkdir("public/images/fractal-voyage", { recursive: true }); await mkdir("public/images/og", { recursive: true });
for (let i = 0; i < model.fractalWaypoints.length; i++) {
  const scene = { ...model.fractalPreset(i), palette: i % 4 }, spec = model.fractalSpec("j", scene), result = model.renderFractal(spec);
  await writeFile(`public/images/fractal-voyage/${model.fractalWaypoints[i].id}.webp`, await sharp(Buffer.from(result.pixels), { raw: { width: spec.width, height: spec.height, channels: 4 } }).webp({ quality: 92 }).toBuffer());
}
const scene = { ...model.initialFractal, iterations: 768, quality: 2 }, spec = model.fractalSpec("j", scene), result = model.renderFractal(spec);
const cover = await sharp(Buffer.from(result.pixels), { raw: { width: spec.width, height: spec.height, channels: 4 } }).webp({ quality: 94 }).toBuffer(); await writeFile("public/images/fractal-voyage/cover.webp", cover);
const field = await sharp(cover).resize(540, 405).png().toBuffer();
for (const locale of ["en", "zh"]) {
  const title = locale === "en" ? '<text x="65" y="270" font-size="86">Fractal</text><text x="65" y="365" font-size="86">Voyage</text>' : '<text x="65" y="320" font-size="88">分形远航</text>';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><radialGradient id="glow"><stop stop-color="#244740"/><stop offset="1" stop-color="#091421"/></radialGradient></defs><rect width="1200" height="630" fill="url(#glow)"/><rect x="20" y="20" width="1160" height="590" rx="24" fill="none" stroke="#81afa166"/><image x="620" y="125" width="540" height="405" href="data:image/png;base64,${field.toString("base64")}"/><g font-family="Segoe UI,Microsoft YaHei,sans-serif" fill="#dfedf0" font-weight="600"><text x="65" y="86" fill="#86d8cd" font-size="24">LJL / RONALDO LI</text>${title}<text x="65" y="438" font-size="24" fill="#bad9d1">${locale === "en" ? "PICK · ZOOM · FOLLOW THE ORBIT" : "点选参数 · 放大边界 · 跟随轨道"}</text><text x="65" y="565" font-size="21">ronaldoli.com</text><text x="914" y="585" font-size="18" fill="#86d8cd">FRACTAL / 01</text></g></svg>`;
  await writeFile(`public/images/og/fractal-voyage-${locale}.png`, await sharp(Buffer.from(svg)).png().toBuffer());
}
console.log("Wrote eight computed Julia portraits, a high-detail cover and two localized social cards.");

import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import ts from "typescript";
function moduleAt(path, imports = {}) { const exports = {}; return readFile(path, "utf8").then(source => { new Function("exports", "require", ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(exports, key => imports[key]); return exports; }); }
const m = await moduleAt("lib/cell-studio.ts"), e = await moduleAt("lib/cell-exports.ts", { "./cell-studio": m });
await mkdir("public/images/cell-studio", { recursive: true }); await mkdir("public/images/og", { recursive: true });
for (let i = 0; i < 8; i++) await writeFile(`public/images/cell-studio/${m.cellStudies[i].id}.webp`, await sharp(Buffer.from(e.cellArtwork(m.cellPreset(i)))).webp({ quality: 94 }).toBuffer());
const cover = await sharp(Buffer.from(e.cellArtwork({ ...m.initialCells, view: "relief", depth: 60 }))).webp({ quality: 95 }).toBuffer();
await writeFile("public/images/cell-studio/cover.webp", cover);
const image = await sharp(cover).resize(570, 570).png().toBuffer();
for (const locale of ["en", "zh"]) {
  const title = locale === "en" ? '<text x="65" y="275" font-size="86">Cell</text><text x="65" y="370" font-size="86">Studio</text>' : '<text x="65" y="320" font-size="86">分区画室</text>';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#112e31"/><rect x="22" y="22" width="1156" height="586" rx="30" fill="none" stroke="#8fb6a7"/><image x="605" y="30" width="570" height="570" href="data:image/png;base64,${image.toString("base64")}"/><g font-family="Segoe UI,Microsoft YaHei,sans-serif" fill="#eef3e8" font-weight="600"><text x="65" y="90" font-size="23" letter-spacing="3">LJL / RONALDO LI</text>${title}<text x="65" y="448" font-size="24" fill="#d8c88f">${locale === "en" ? "MOVE A SEED. REDRAW THE EDGES." : "移动一颗种子，重画周围边界。"}</text><text x="65" y="560" font-size="22">ronaldoli.com</text></g></svg>`;
  await writeFile(`public/images/og/cell-studio-${locale}.png`, await sharp(Buffer.from(svg)).png().toBuffer());
}
console.log("Generated eight numerical cell portraits, the extruded cover and two localised social cards.");

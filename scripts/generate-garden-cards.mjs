import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import ts from "typescript";

const model = {};
new Function("exports", ts.transpileModule(await readFile("lib/signal-garden.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(model);
const cells = model.gardenSpecimens[1].cells;
const rectangles = cells.flatMap((value, i) => value ? [`<rect x="${730 + (i % 48 - 17) * 25}" y="${160 + (Math.floor(i / 48) - 9) * 25}" width="19" height="19" rx="4" fill="#8fffe0"/>`] : []).join("");
await mkdir("public/images/og", { recursive: true });
for (const locale of ["en", "zh"]) {
  const title = locale === "en" ? '<text x="65" y="270" font-size="88">Signal</text><text x="65" y="365" font-size="88">Garden</text>' : '<text x="65" y="310" font-size="88">信号花园</text>';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><defs><radialGradient id="bg"><stop stop-color="#244f46"/><stop offset="1" stop-color="#071b1b"/></radialGradient></defs><rect width="1200" height="630" fill="url(#bg)"/><rect x="20" y="20" width="1160" height="590" rx="24" fill="none" stroke="#8fffe046"/><ellipse cx="880" cy="325" rx="280" ry="225" fill="none" stroke="#8fffe026"/><g font-family="Segoe UI,Microsoft YaHei,sans-serif" fill="#e1f8f0" font-weight="600"><text x="65" y="86" fill="#8fffe0" font-size="24">LJL / RONALDO LI</text>${title}<text x="65" y="436" font-size="25" fill="#b9dfd2">${locale === "en" ? "DRAW · EVOLVE · COMPARE" : "绘制种子 · 改变规则 · 看见生长"}</text><text x="65" y="565" font-size="21">ronaldoli.com</text><text x="900" y="565" font-size="21" fill="#8fffe0">B3 / S23</text></g>${rectangles}</svg>`;
  await writeFile(`public/images/og/signal-garden-${locale}.png`, await sharp(Buffer.from(svg)).png().toBuffer());
}
console.log("Wrote bilingual Signal Garden share cards (1200 × 630).");

import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import ts from "typescript";
const model = {};
new Function("exports", ts.transpileModule(await readFile("lib/route-weaver.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(model);
function portrait(svg) {
  const footer = svg.lastIndexOf('<g fill=');
  if (footer < 0) throw new Error("Expected the export footer before generating artwork");
  return svg.slice(0, footer) + "</svg>";
}
await mkdir("public/images/route-weaver", { recursive: true });
await mkdir("public/images/og", { recursive: true });
for (let i = 0; i < 8; i++) {
  const scene = model.tourPreset(i), svg = model.tourSVG({ scene, reference: { ...scene, method: "manual" } });
  const image = await sharp(Buffer.from(portrait(svg))).extract({ left: 0, top: 0, width: 800, height: 560 }).webp({ quality: 94 }).toBuffer();
  await writeFile(`public/images/route-weaver/${model.tourStudies[i].id}.webp`, image);
}
const cover = await sharp(Buffer.from(portrait(model.tourSVG({ scene: model.initialTour, reference: { ...model.initialTour, method: "manual" } })))).extract({ left: 0, top: 0, width: 800, height: 560 }).webp({ quality: 94 }).toBuffer();
await writeFile("public/images/route-weaver/cover.webp", cover);
const art = await sharp(cover).resize(550, 385).png().toBuffer();
for (const locale of ["en", "zh"]) {
  const title = locale === "en" ? '<text x="60" y="270" font-size="78">Tour</text><text x="60" y="360" font-size="78">Workshop</text>' : '<text x="60" y="315" font-size="86">巡回工坊</text>';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#111f33"/><path d="M35,105H1165 M35,535H1165" stroke="#526780"/><image x="615" y="125" width="550" height="385" href="data:image/png;base64,${art.toString("base64")}"/><g fill="#edf1f6" font-family="Segoe UI,Microsoft YaHei,sans-serif" font-weight="600"><text x="60" y="75" font-size="23" letter-spacing="4">LJL / RONALDO LI</text>${title}<text x="60" y="440" font-size="23" fill="#ffcb82">${locale === "en" ? "SAME STOPS. A DIFFERENT ORDER." : "站点不变，换一种顺序。"}</text><text x="60" y="586" font-size="22">ronaldoli.com</text><text x="905" y="586" font-size="18" fill="#a6b9d3">TOUR / 08 STOPS</text></g></svg>`;
  await writeFile(`public/images/og/route-weaver-${locale}.png`, await sharp(Buffer.from(svg)).png().toBuffer());
}
console.log("Wrote eight actual tour portraits, one cover and two localised social cards.");

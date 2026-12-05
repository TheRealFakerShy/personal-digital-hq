import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import ts from "typescript";

const model = {};
new Function("exports", ts.transpileModule(await readFile("lib/photon-relay.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(model);
await mkdir("public/images/photon-relay", { recursive: true });
await mkdir("public/images/og", { recursive: true });
for (const chapter of model.photonChapters) {
  await writeFile(`public/images/photon-relay/${chapter.id}.webp`, await sharp(Buffer.from(model.photonSVG(chapter.board))).extract({ left: 0, top: 80, width: 640, height: 640 }).webp({ quality: 90 }).toBuffer());
}
const board = model.seededPhoton("light-in-transit"), solution = model.nearestPhoton(model.photonSolutions(board), board.initial);
const cover = await sharp(Buffer.from(model.photonSVG(board, solution.mask))).extract({ left: 0, top: 80, width: 640, height: 640 }).webp({ quality: 92 }).toBuffer();
await writeFile("public/images/photon-relay/cover.webp", cover);
const field = await sharp(cover).resize(490, 490).png().toBuffer();
for (const locale of ["en", "zh"]) {
  const title = locale === "en" ? '<text x="65" y="272" font-size="86">Photon</text><text x="65" y="367" font-size="86">Relay</text>' : '<text x="65" y="322" font-size="88">光子接力</text>';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><defs><radialGradient id="glow"><stop stop-color="#34304f"/><stop offset="1" stop-color="#0d1427"/></radialGradient></defs><rect width="1200" height="630" fill="url(#glow)"/><rect x="20" y="20" width="1160" height="590" rx="24" fill="none" stroke="#9a82b480"/><image x="650" y="65" width="490" height="490" href="data:image/png;base64,${field.toString("base64")}"/><g font-family="Segoe UI,Microsoft YaHei,sans-serif" fill="#e5edf9" font-weight="600"><text x="65" y="86" fill="#c3a6ef" font-size="24">LJL / RONALDO LI</text>${title}<text x="65" y="442" font-size="24" fill="#cfbee8">${locale === "en" ? "TURN · SPLIT · CONNECT" : "转动镜面 · 分开光束 · 同时点亮"}</text><text x="65" y="565" font-size="21">ronaldoli.com</text><text x="914" y="585" font-size="18" fill="#c3a6ef">PHOTON / 01</text></g></svg>`;
  await writeFile(`public/images/og/photon-relay-${locale}.png`, await sharp(Buffer.from(svg)).png().toBuffer());
}
console.log("Wrote eight opening-board covers, one independent solved cover and two social cards.");

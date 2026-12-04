import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";
import ts from "typescript";

const model = {};
new Function("exports", ts.transpileModule(await readFile("lib/form-foundry.ts", "utf8"), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(model);
const mesh = model.makeFormMesh(model.formPreset(0, 2)), view = { ...model.initialFoundryView, yaw: 28, pitch: -28, zoom: 130 };
function object(width, height) {
  const points = model.projectForm(mesh, view, width, height), normals = mesh.normals.map(n => model.rotateForm(n, view));
  const depth = mesh.vertices.map(p => model.rotateForm(model.sub3(p, mesh.bounds.center), view)[2]);
  return mesh.faces.map(face => ({ face, z: face.reduce((sum, i) => sum + depth[i], 0) / 3 })).sort((a, b) => a.z - b.z).map(({ face }) => {
    const normal = model.unit3(face.reduce((sum, i) => sum.map((n, k) => n + normals[i][k]), [0, 0, 0]));
    const light = model.unit3([-.55, .8, 1]), strength = .25 + Math.max(0, model.dot3(normal, light)) * .75;
    const colour = [130, 220, 199].map(value => Math.round(value * strength));
    const fill = `rgb(${colour.join(",")})`;
    return `<polygon points="${face.map(i => points[i].map(n => n.toFixed(2)).join(",")).join(" ")}" fill="${fill}" stroke="${fill}" stroke-width=".45"/>`;
  }).join("");
}
await mkdir("public/images/form-foundry", { recursive: true });
await mkdir("public/images/og", { recursive: true });
const background = '<defs><radialGradient id="glow"><stop stop-color="#315455"/><stop offset="1" stop-color="#10232c"/></radialGradient></defs>';
const hero = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="800">${background}<rect width="1000" height="800" fill="url(#glow)"/><ellipse cx="500" cy="440" rx="370" ry="190" fill="none" stroke="#a2e0cf25"/>${object(1000, 800)}</svg>`;
await writeFile("public/images/form-foundry/ring.webp", await sharp(Buffer.from(hero)).webp({ quality: 90 }).toBuffer());
for (const locale of ["en", "zh"]) {
  const title = locale === "en" ? '<text x="65" y="270" font-size="88">Form</text><text x="65" y="365" font-size="88">Foundry</text>' : '<text x="65" y="310" font-size="80">形态铸造室</text>';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">${background}<rect width="1200" height="630" fill="url(#glow)"/><rect x="20" y="20" width="1160" height="590" rx="24" fill="none" stroke="#a2e0cf45"/><g transform="translate(600 65)">${object(540, 490)}</g><g font-family="Segoe UI,Microsoft YaHei,sans-serif" fill="#e4f0e9" font-weight="600"><text x="65" y="86" fill="#a2e0cf" font-size="24">LJL / RONALDO LI</text>${title}<text x="65" y="436" font-size="25" fill="#bdd6cd">${locale === "en" ? "SHAPE · LIGHT · COMPARE" : "塑造形态 · 转换视角 · 带走模型"}</text><text x="65" y="565" font-size="21">ronaldoli.com</text><text x="914" y="565" font-size="21" fill="#a2e0cf">FORM / 01</text></g></svg>`;
  await writeFile(`public/images/og/form-foundry-${locale}.png`, await sharp(Buffer.from(svg)).png().toBuffer());
}
console.log("Wrote the mesh-derived WebP cover and two localized social cards.");

import { mkdir, readFile, writeFile } from "node:fs/promises";
import ts from "typescript";
import sharp from "sharp";

async function source(name, imports={}) {
  const exports={};
  const js=ts.transpileModule(await readFile("lib/"+name+".ts","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  new Function("exports","require",js)(exports,key=>imports[key]);
  return exports;
}
const m=await source("finish-camera");
const a=await source("finish-art",{"./finish-camera":m});
const dir="public/images/finish-camera";
await mkdir(dir,{recursive:true});
const scene=(race,t)=>a.road+a.bodies.map((body,i)=>`<g transform="translate(${a.roadX(race,i,t)} ${a.rowY(i)})">${body}</g>`).join("");
const render=(svg)=>sharp(Buffer.from(svg));
const cover=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="720"><rect width="1080" height="720" fill="#101927"/><g transform="translate(520 365) rotate(-16) scale(1.63) translate(-540 -240)">${scene(m.initialFinish.race,12)}</g></svg>`;
await writeFile(dir+"/cover.webp",await render(cover).webp({quality:93}).toBuffer());
for(const [i,f] of m.finishes.entries()){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="480">${a.strip(f.race)}</svg>`;
  await writeFile(dir+"/"+i+".webp",await render(svg).resize(756).webp({quality:89}).toBuffer());
}
for(const zh of [false,true]){
  const card=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#101927"/><g transform="translate(893 315) rotate(-16) scale(1.48) translate(-540 -240)">${scene(m.initialFinish.race,12)}</g><path fill="#101927" d="M0 0H620L500 630H0Z"/><g fill="#f8faf5" font-family="Segoe UI,Microsoft YaHei,sans-serif" font-weight="bold"><text x="52" y="100" font-size="24" fill="#ff7959">LJL   /   019</text><text x="52" y="306" font-size="84">${zh?"终点判读室":"Finish"}</text><text x="52" y="398" font-size="84">${zh?"":"Camera"}</text><text x="52" y="550" font-size="26">ronaldoli.com</text></g></svg>`;
  await writeFile("public/images/og/finish-camera-"+(zh?"zh":"en")+".png",await render(card).png({palette:true,colours:192}).toBuffer());
}

// Run from the repository root with the same canvas renderer as the interactive page.
import { chromium } from "@playwright/test";
import { mkdir, readFile } from "node:fs/promises";
import sharp from "sharp";
import ts from "typescript";

const browser = await chromium.launch({executablePath:process.env.CHROME_PATH});
try {
  const page=await browser.newPage();
  const source=ts.transpileModule(await readFile("lib/night-view.ts","utf8"),{
    compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}
  }).outputText;
  await page.addScriptTag({content:"var exports={};"+source});
  await mkdir("public/images/night-lines",{recursive:true});
  for(let i=0;i<4;i++){
    const png=await page.evaluate(city=>{
      const panel=()=>Object.assign(document.createElement("canvas"),{width:1440,height:660});
      const bg=panel(),frame=panel();
      const scene={city,light:[2,0,1,0][city],weather:[0,0,2,0][city],seed:27,frame:46};
      window.exports.paintCity(bg,scene);
      window.exports.drawFrame(frame,bg,scene,scene.frame);
      return frame.toDataURL("image/png");
    },i);
    await sharp(Buffer.from(png.split(",")[1],"base64")).resize(i===3?1440:640)
      .webp({quality:88}).toFile("public/images/night-lines/"+i+".webp");
  }
} finally {await browser.close();}

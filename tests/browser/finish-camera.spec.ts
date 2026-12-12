import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "./fixtures";
import { challenge, callFor, decodeFinish, encodeFinish, initialFinish } from "../../lib/finish-camera";
const path="/formula-1/finish-camera";
const button=(p:Page,name:string)=>p.getByRole("button",{name,exact:true});
const slider=(p:Page,name:string)=>p.getByRole("slider",{name,exact:true});
async function start(page:Page){
  await page.goto(path);
  await expect(button(page,"Share finish")).toBeEnabled();
}
async function shared(page:Page){
  await button(page,"Share finish").click();
  return new URL(await page.getByLabel("Finish link",{exact:true}).inputValue());
}
test("position, one-ms scrub, cursor swap and lens agree",async({page})=>{
  const errors:string[]=[];page.on("pageerror",err=>errors.push(err.message));
  await start(page);
  await expect(page.locator('[data-car="19"]')).toHaveAttribute("transform","translate(425 63)");
  await button(page,"+1 ms").click();
  await expect(slider(page,"Playhead")).toHaveValue("13");
  await button(page,"Swap cursors").click();
  await expect(slider(page,"Playhead")).toHaveValue("15");
  await expect(slider(page,"Reference")).toHaveValue("13");
  await page.getByRole("button",{name:/Magnify arrivals/}).click();
  await button(page,"#19 -3 ms").click();
  await expect(slider(page,"Playhead")).toHaveValue("12");
  expect(errors).toEqual([]);
});
test("car settings and changing the sample phase survive a bilingual link",async({page})=>{
  await start(page);
  await slider(page,"Clock offset").press("ArrowRight");
  await slider(page,"Speed #27").press("End");
  await slider(page,"Arrival #19").press("Home");
  const url=await shared(page),frame=decodeFinish(url.searchParams.get("finish"))!;
  expect(frame.race).toEqual({lanes:[[0,252],[15,324],[34,225]],step:10,phase:1});
  await page.goto("/zh"+url.pathname+url.search);
  await expect(slider(page,"车速 #27")).toHaveValue("324");
  await expect(slider(page,"采样起点")).toHaveValue("1");
  await page.getByLabel("采样间隔",{exact:true}).selectOption("1");
  await expect(slider(page,"采样起点")).toBeDisabled();
});
test("manual playback stops, rewinds and respects a paused frame",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await start(page);
  await page.waitForTimeout(250);
  await expect(slider(page,"Playhead")).toHaveValue("12");
  await button(page,"Rewind").click();
  await expect(slider(page,"Playhead")).toHaveValue("-30");
  await button(page,"Play").click();
  await expect(slider(page,"Playhead")).not.toHaveValue("-30");
  await button(page,"Pause").click();
  const frozen=await slider(page,"Playhead").inputValue();
  await page.waitForTimeout(250);
  await expect(slider(page,"Playhead")).toHaveValue(frozen);
});
test("the challenge reveals actual values only after each answer and can be replayed",async({page})=>{
  await start(page);
  const zone=page.locator("#finish-calls");
  for(let i=0;i<5;i++){
    const answer=callFor(challenge(1919,i));
    await expect(zone.getByText(/Actual arrivals/)).toHaveCount(0);
    const b=zone.getByRole("button",{name:answer==="group"?"Too close to call":"#"+answer,exact:true});
    await b.click();
    await expect(b).toBeDisabled();
    await expect(zone.getByText(/Actual arrivals/)).toBeVisible();
    if(i===0){
      await button(page,"Inspect this round").click();
      expect(decodeFinish((await shared(page)).searchParams.get("finish"))!.race).toEqual(challenge(1919,i));
    }
    if(i<4)await button(page,"Next round").click();
  }
  await expect(zone).toContainText("Correct 5 / 5");
  await button(page,"Replay set").click();
  await expect(zone).toContainText("Correct 0 / 0");
  await button(page,"New set").click();
  expect((await shared(page)).searchParams.get("set")).toBe("1920");
});
test("local shelf, valid imports and invalid settings preserve the intended frame",async({page})=>{
  await start(page);
  await page.getByText("Save and import",{exact:true}).click();
  await button(page,"Save frame").click();
  await page.getByLabel("Simulation",{exact:true}).selectOption("1");
  await expect(slider(page,"Playhead")).toHaveValue("26");
  await page.waitForTimeout(550);
  await page.goto(path);
  await expect(slider(page,"Playhead")).toHaveValue("26");
  await page.getByText("Save and import",{exact:true}).click();
  await button(page,"1 · 12 ms").click();
  await expect(slider(page,"Playhead")).toHaveValue("12");
  const input=page.getByLabel("Paste link or JSON",{exact:true});
  await input.fill('{"code":"1,2,3"}');
  await button(page,"Import frame").click();
  await expect(page.getByText(/Invalid settings/)).toBeVisible();
  await expect(slider(page,"Playhead")).toHaveValue("12");
  await input.fill(JSON.stringify({code:encodeFinish({...initialFinish,time:89})}));
  await button(page,"Import frame").click();
  await expect(slider(page,"Playhead")).toHaveValue("89");
});
test("actual PNG, CSV, JSON, SVG and animated replay downloads",async({page})=>{
  await start(page);
  for(const name of ["PNG","Motion SVG","SVG","CSV","JSON"]){
    const download=page.waitForEvent("download");
    await button(page,name).click();
    const data=await readFile(await (await download).path());
    if(name==="PNG")expect([data.readUInt32BE(16),data.readUInt32BE(20)]).toEqual([2160,2060]);
    if(name==="JSON")expect(decodeFinish(JSON.parse(data.toString()).code)).toEqual(initialFinish);
    if(name==="CSV")expect(data.toString().trim().split("\n")).toHaveLength(4);
    if(name.includes("SVG")){
      const parsed=await page.evaluate(str=>{
        const xml=new DOMParser().parseFromString(str,"image/svg+xml");
        return [xml.querySelectorAll("parsererror").length,xml.querySelectorAll("animateTransform").length];
      },data.toString());
      expect(parsed).toEqual([0,name==="SVG"?0:4]);
    }
  }
});
test("touch on the strip moves the playhead on a narrow display",async({browser})=>{
  const context=await browser.newContext({hasTouch:true,viewport:{width:390,height:915}});
  const page=await context.newPage();await start(page);
  const tape=page.getByRole("img",{name:/Continuous finish/});
  await tape.scrollIntoViewIfNeeded();
  const box=(await tape.boundingBox())!;
  await page.touchscreen.tap(box.x+box.width*484/1080,box.y+box.height/2);
  expect(Math.abs(Number(await slider(page,"Playhead").inputValue())-50)).toBeLessThanOrEqual(1);
  await context.close();
});
test("without scripts the illustrations, readings and both discovery paths remain available",async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false}),page=await context.newPage();
  await page.goto("/zh"+path);
  await expect(page.getByRole("heading",{name:"终点判读室",exact:true})).toBeVisible();
  await expect(page.locator('a[href*="?finish="] img')).toHaveCount(8);
  await expect(page.locator('a[href="/api/finish-camera.json"]')).toBeVisible();
  for(const route of ["/","/zh/formula-1"]){
    await page.goto(route);
    await expect(page.locator("#finish-camera-feature a").first()).toBeVisible();
  }
  await context.close();
});
test("denied browser storage keeps playback and share working",async({page})=>{
  await page.addInitScript(()=>{Storage.prototype.setItem=()=>{throw new Error("Quota");};});
  await start(page);
  await expect(page.getByText(/Storage unavailable. Copy a link/)).toBeVisible();
  await button(page,"+1 ms").click();
  expect(decodeFinish((await shared(page)).searchParams.get("finish"))!.time).toBe(13);
});

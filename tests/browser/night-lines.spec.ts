import { expect, test } from "./fixtures";
import { readFile } from "node:fs/promises";
import { discussionPath } from "../../lib/community";

test.use({ reducedMotion:"reduce" });

test("Ticket, controls, movement and language preserve a chosen window",async({page})=>{
  expect(discussionPath("/zh/life/night-lines")).toBe("/life/night-lines");
  const errors:string[]=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto("/life/night-lines#ride=2-1-2-37-816");
  const desk=page.locator("#night-window");
  const slider=desk.getByRole("slider");
  await expect(slider).toHaveValue("37");
  await expect(desk).toHaveAttribute("data-night-ticket","2-1-2-37-816");
  const frame=()=>desk.locator("canvas").evaluate(el=>(el as HTMLCanvasElement).toDataURL().slice(-2000));
  const first=await frame();
  await desk.getByText("Rain",{exact:true}).click();
  expect(await frame()).not.toBe(first);
  const speed=desk.getByRole("button",{name:"Change speed"});
  for(const label of ["2×","0.5×","1×"]){await speed.click();await expect(speed).toHaveText(label);}
  await desk.getByText("Depart",{exact:false}).click();
  await expect.poll(()=>slider.inputValue()).not.toBe("37");
  await desk.getByText("Pause",{exact:false}).click();
  await slider.fill("68");
  await desk.getByPlaceholder("Leave blank to use the scene caption").fill("Local only");
  await desk.getByText("Share ticket",{exact:false}).click();
  const link=await desk.locator("input[readonly]").inputValue();
  expect(link).toContain("#ride=2-1-1-68-816");
  expect(link).not.toContain("Local");
  await page.getByLabel("Choose language",{exact:true}).click();
  await page.locator(".language-link").click();
  await expect(page).toHaveURL(/zh\/life\/night-lines#ride=2-1-1-68-816$/);
  await expect(slider).toHaveValue("68");
  await page.locator("[data-ride]").first().click();
  await expect(desk).toHaveAttribute("data-night-ticket","0-0-0-34-27");
  await expect(desk).toBeInViewport();
  expect(errors).toEqual([]);
});

test("Canvas output, looping audio and both downloads work offline",async({page})=>{
  await page.goto("/zh/life/night-lines");
  const desk=page.locator("#night-window");
  const play=desk.getByRole("button",{name:/海湾的余温/});
  await expect(desk.locator("audio")).toHaveJSProperty("paused",true);
  await play.click();
  await expect.poll(()=>desk.locator("audio").evaluate(a=>(a as HTMLAudioElement).currentTime)).toBeGreaterThan(0);
  await desk.getByText("北京",{exact:false}).first().click();
  await expect(desk.locator("audio")).toHaveJSProperty("paused",true);
  for(const type of ["WAV","PNG"]){
    const pending=page.waitForEvent("download");
    await desk.getByRole("button",{name:new RegExp(type)}).click();
    const file=await pending;
    const bytes=await readFile(await file.path());
    if(type==="PNG"){
      expect(bytes.toString("ascii",1,4)).toBe("PNG");
      expect(bytes.readUInt32BE(16)).toBe(2160);
      expect(bytes.readUInt32BE(20)).toBe(1260);
      expect(bytes.length).toBeGreaterThan(50000);
    }else expect(bytes.toString("ascii",8,12)).toBe("WAVE");
  }
});

test("Live city comparison moves by one hour and exports 30 minutes with no attendees",async({page})=>{
  await page.goto("/zh/contact");
  const dock=page.locator(".city-clock");
  await dock.locator("summary").click();
  const times=dock.locator("strong");
  await expect(times).toHaveCount(5);
  expect(await times.nth(1).textContent()).toBe(await times.nth(4).textContent());
  const previous=Number((await times.first().innerText()).split(":")[0]);
  await dock.getByText("+1 h").click();
  expect(Number((await times.first().innerText()).split(":")[0])).toBe((previous+1)%24);
  const pending=page.waitForEvent("download");
  await dock.getByText("ICS",{exact:false}).click();
  const text=await readFile(await (await pending).path(),"utf8");
  const fields=[...text.matchAll(/DT(?:START|END):(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)(\d\d)Z/g)]
    .map(([,y,m,d,h,min,sec])=>Date.UTC(+y,+m-1,+d,+h,+min,+sec));
  expect(fields[1]-fields[0]).toBe(1800000);
  expect(text).not.toMatch(/ATTENDEE|ORGANIZER|METHOD:REQUEST/);
});

test("The compact field archive keeps its records and details",async({page})=>{
  await page.goto("/explore/field-archive");
  const lab=page.getByTestId("field-archive"),control=lab.getByRole("button",{name:"Compact index"});
  const records=lab.locator("[data-testid^=archive-record-]");
  const count=await records.count();
  expect(count).toBeGreaterThan(10);
  await expect(control).toHaveAttribute("aria-pressed","true");
  await records.first().locator("summary").first().click();
  await control.click();
  await expect(records).toHaveCount(count);
  await expect(records.first().locator("details").first()).toHaveJSProperty("open",true);
  await expect(control).toHaveAttribute("aria-pressed","false");
});

test("Without scripting all twelve bilingual captions and destination links survive",async({browser})=>{
  const ctx=await browser.newContext({javaScriptEnabled:false});
  try {
    const page=await ctx.newPage();
    for(const prefix of ["","/zh"]){
      await page.goto(prefix+"/life/night-lines");
      await expect(page.locator("h4")).toHaveCount(12);
      await expect(page.locator("[data-ride] + a")).toHaveCount(12);
      await expect(page.locator("noscript p").first()).toBeVisible();
    }
  } finally {await ctx.close();}
});

for(const prefix of ["","/zh"])test("Narrow and wide layouts keep controls onscreen "+prefix,async({page})=>{
  for(const path of ["/life/night-lines","/about","/now","/contact","/explore/field-archive"]){
    await page.goto(prefix+path);
    await page.locator(".city-clock summary").click();
    for(const width of [320,375,390,768,1024,1440,1920]){
      await page.setViewportSize({width,height:900});
      await page.evaluate(w=>{document.documentElement.style.fontSize=w<=390?"125%":"100%";document.documentElement.dataset.theme=w===375||w===1024?"dark":"light";},width);
      const spill=await page.evaluate(()=>[...document.querySelectorAll<HTMLElement>("html,.site-header,.profile-hero,.city-clock,#night-window,#night-window button,.folio-links")].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+3).map(e=>e.id||e.className||e.tagName));
      expect(spill,path+" at "+width).toEqual([]);
    }
  }
});

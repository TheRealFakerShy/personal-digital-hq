import {expect,test} from "./fixtures";
import {pilotMemo,pilotPresets,pilotResult} from "../../lib/ocbc-pilot";
import {discussionPath} from "../../lib/community";
import {filterDirectory} from "../../lib/content-directory";
import {navigationEntries,searchNavigation} from "../../lib/quick-navigation";

test("operating return stays separate from service gates and one-time cash",()=>{
  const base=pilotResult(pilotPresets[0].inputs);
  expect(base.annual).toBe(290);
  expect(base.months[0].value).toBe(-1500);
  expect(base.months[36].value).toBe(-630);
  expect(base.payback).toBeCloseTo(62.0689655);
  expect(base.passes).toBe(false);
  const unresolved=pilotResult(pilotPresets[1].inputs);
  expect(unresolved.annual).toBe(520);
  expect(unresolved.passes).toBe(false);
  expect(pilotResult(pilotPresets[2].inputs).passes).toBe(true);
  const edge={...pilotPresets[2].inputs,customers:95,balances:95,avoided:180};
  expect(pilotResult(edge).checks).toEqual([true,true,true,false,true]);
  expect(pilotResult(edge).payback).toBeNull();
  expect(pilotResult({...edge,avoided:190,customers:94}).checks[0]).toBe(false);
  expect(pilotResult({...edge,avoided:190,balances:94}).checks[1]).toBe(false);
  const memo=pilotMemo(pilotPresets[2].inputs,"en",pilotPresets[0].inputs);
  expect(memo).toContain("Pinned comparison");
  expect(memo).toContain("Annual net contribution = 700 − 100 − 80 = 520");
  expect(memo).toContain("asset sales");
});

test("case has shared reading identity and discoverable bilingual entrances",()=>{
  expect(discussionPath("/zh/work/ocbc/#ocbc-pilot-title")).toBe("/work/ocbc");
  expect(filterDirectory("work","OCBC")).toEqual(expect.arrayContaining([expect.objectContaining({id:"ocbc",href:"/work/ocbc"})]));
  for(const locale of ["en","zh"] as const){
    const results=searchNavigation(navigationEntries(locale),"OCBC");
    expect(results).toEqual(expect.arrayContaining([expect.objectContaining({id:"ocbc"}),expect.objectContaining({id:"ocbc-pilot"})]));
  }
});

for(const [locale,width,theme] of [["en",1440,"light"],["zh",390,"dark"],["en",390,"dark"],["zh",1440,"light"]] as const){
  test("pilot comparison, conditions and export in "+locale+" "+width,async({page})=>{
    await page.setViewportSize({width,height:1000});
    await page.addInitScript(theme=>localStorage.setItem("ronaldo-theme",theme),theme);
    await page.goto((locale==="zh"?"/zh":"")+"/work/ocbc");
    await page.addStyleTag({content:"html {font-size:125%;}"});
    const lab=page.locator("#ocbc-pilot");
    const presets=lab.getByRole("group").getByRole("button");
    await expect(presets.first()).toBeEnabled();
    await expect(lab.getByTestId("pilot-annual")).toHaveText("290");
    await lab.getByRole("button",{name:locale==="zh"?"固定当前方案作对照":"Pin current scenario"}).click();
    await presets.nth(1).click();
    await expect(lab.getByTestId("pilot-annual")).toHaveText("520");
    await expect(lab.locator('[role="status"]').first()).toContainText("3/5");
    await presets.last().click();
    await expect(lab.locator('[role="status"]').first()).toContainText("5/5");
    const table=lab.getByRole("table");
    await expect(table.locator("tbody tr").last().getByRole("cell")).toHaveText(["60","-630"]);
    const summary=lab.getByText(locale==="zh"?"查看固定对照的全部假设":"Inspect every pinned assumption",{exact:true});
    await summary.click();
    await expect(lab.locator("details[open]")).toContainText("470");
    await page.locator("#ocbc-avoided").press("Home");
    await expect(lab.getByTestId("pilot-annual")).toHaveText("-180");
    await expect(lab.locator('[role="status"]').first()).toContainText("4/5");
    const [download]=await Promise.all([page.waitForEvent("download"),lab.getByRole("button",{name:locale==="zh"?"下载完整推演记录":"Download the full rehearsal"}).click()]);
    expect(download.suggestedFilename()).toBe("ocbc-pilot-"+locale+".md");
    const fs=await import("node:fs/promises");
    const text=await fs.readFile((await download.path())!,"utf8");
    expect(text).toContain("0 − 100 − 80 = -180");
    expect(text).toContain("470 − 100 − 80 = 290");
    expect(text).toContain("OCBC_Group1_Final.pdf");
    expect(await lab.evaluate(el=>[...el.querySelectorAll("*")].filter(item=>{
      const rect=item.getBoundingClientRect();
      return rect.width>0&&rect.right>innerWidth+1;
    }).length)).toBe(0);
    await expect(page.locator("html")).toHaveAttribute("data-theme",theme);
    await expect(page.locator('a[href="'+(locale==="zh"?"":"/zh")+'/work/ocbc"]')).not.toHaveCount(0);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href",/\/work\/ocbc\/?$/);
    await expect(page.locator('a[href="#ocbc-pilot-title"]')).not.toHaveCount(0);
  });
}

test("download failure leaves a complete copyable rehearsal",async({page})=>{
  await page.goto("/work/ocbc");
  const lab=page.locator("#ocbc-pilot");
  await expect(lab.getByRole("group").getByRole("button").first()).toBeEnabled();
  await page.evaluate(()=>{URL.createObjectURL=()=>{throw new Error("unavailable");};});
  await lab.getByRole("button",{name:"Download the full rehearsal"}).click();
  await expect(lab.getByRole("textbox",{name:"Copyable rehearsal"})).toHaveValue(/Annual net contribution = 470 − 100 − 80 = 290/);
});

test("both editions preserve the case and default calculation without JavaScript",async({browser})=>{
  const context=await browser.newContext({baseURL:"http://127.0.0.1:4173",javaScriptEnabled:false,viewport:{width:390,height:900}});
  try{
    for(const prefix of ["","/zh"]){
      const page=await context.newPage();
      await page.goto(prefix+"/work/ocbc");
      await expect(page.getByRole("heading",{level:1})).toBeVisible();
      await expect(page.locator("#ocbc-sources-title")).toHaveCount(1);
      await expect(page.locator("#ocbc-pilot").getByTestId("pilot-annual")).toHaveText("290");
      await expect(page.locator("#ocbc-avoided")).toBeDisabled();
      await expect(page.locator("#ocbc-pilot noscript p")).toContainText("JavaScript");
      for(const id of ["context","initiatives","service","economics","pilot","roadmap","sources"]){
        await expect(page.locator("#ocbc-"+id+"-title")).toHaveCount(1);
      }
      await page.close();
    }
  }finally{await context.close();}
});

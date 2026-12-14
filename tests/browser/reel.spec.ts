import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures";
import { discussionPath } from "../../lib/community";
test.use({reducedMotion:"reduce"});

test("A reel survives edits, gallery navigation, language switch and download",async({page})=>{
  expect(discussionPath("/zh/work/reel")).toBe("/work/reel");
  const errors:string[]=[];
  page.on("pageerror",error=>errors.push(error.message));
  await page.goto("/work/reel");
  const player=page.locator("[data-reel]"),add=player.getByRole("button",{name:/Add to reel/});
  await add.click();
  await player.getByRole("slider").last().fill("3");
  await add.click();
  await page.locator("a[data-cut]").nth(2).click();
  await expect(player).toHaveAttribute("data-reel","2-12-15.0-5-2.0-5-3");
  await player.getByRole("button",{name:"Move earlier"}).last().click();
  await player.getByRole("button",{name:"Copy link"}).click();
  await expect(player.getByRole("textbox")).toHaveValue(/#cut=2-12-15.0-5-3.0-5-2$/);
  await page.locator(".language-menu summary").click();
  await page.locator(".language-link").click();
  await expect(page).toHaveURL(/zh\/work\/reel#cut=2-12-15.0-5-3.0-5-2$/);
  await expect(player.getByRole("listitem")).toHaveCount(2);
  const pending=page.waitForEvent("download");
  await player.getByRole("button",{name:/下载离线手册/}).click();
  const html=await readFile(await (await pending).path(),"utf8");
  expect(html.match(/<article>/g)).toHaveLength(2);
  expect(html).toContain("/zh/work/queue-studio");
  expect(html).not.toContain("<script");
  await player.getByRole("button",{name:"移除"}).first().click();
  await page.reload();
  await expect(player.getByRole("listitem")).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("Six long pages filter in place, and anchors restore excluded content",async({page})=>{
  await page.setViewportSize({width:390,height:900});
  for(const path of ["/work","/formula-1","/gaming","/life","/explore",""]){
    await page.goto("/zh"+path);
    const bar=page.locator(".section-filter");
    await expect(bar).toBeVisible();
    const height=()=>page.evaluate(()=>document.documentElement.scrollHeight);
    const before=await height();
    const buttons=bar.getByRole("button");
    for(let i=1;i<await buttons.count();i++){
      await buttons.nth(i).click();
      await expect(buttons.nth(i)).toHaveAttribute("aria-pressed","true");
      await expect.poll(height).toBeLessThan(before*.9);
      expect(await page.locator("template[data-slice] ~ :is(article,section,div,nav):visible").count()).toBeGreaterThan(0);
    }
    if(path==="/work"){
      await page.locator('.pillar-index-shortcuts a').first().click();
      await expect(page.locator(".pillar-lenses")).toBeVisible();
    }else{
      await buttons.first().click();
    }
    await expect(page.locator("[data-omitted]")).toHaveCount(0);
  }
});

test("All scenes fit a narrow screen at larger text size in both languages",async({page})=>{
  await page.setViewportSize({width:320,height:820});
  for(const prefix of ["/zh",""]){
    await page.goto(prefix+"/work/reel#cut=8-9-1000");
    await page.evaluate(()=>document.documentElement.style.fontSize="125%");
    const player=page.locator("[data-reel]");
    await expect(player.getByRole("status")).not.toBeEmpty();
    const tabs=player.getByRole("group").getByRole("button");
    for(let i=0;i<6;i++){
      await tabs.nth(i).click();
      await player.getByRole("slider").last().press("End");
      expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      expect(await player.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
    }
  }
});

test("Rhythm comparison only starts on request and stops on an edit",async({page})=>{
  await page.goto("/work/reel#cut=4-5-8");
  const desk=page.locator("[data-reel]");
  const start=desk.getByRole("button",{name:/Hear one cycle/});
  await start.click();
  await expect(desk.getByRole("button",{name:"Stop audio"})).toBeVisible();
  await desk.getByRole("slider").first().fill("6");
  await expect(start).toBeVisible();
  await expect(desk.getByText("24 beats",{exact:true})).toBeVisible();
});

test("A hint meets its goal and the saved baseline survives a return from the gallery",async({page})=>{
  await page.goto("/zh/work/reel");
  const player=page.locator("[data-reel]");
  await player.getByRole("button",{name:/加入选集/}).click();
  await player.locator("summary").click();
  await player.getByRole("button",{name:"试这个方案"}).click();
  await expect(player.getByText(/已达成/)).toContainText("已达成");
  await expect(player.getByRole("listitem")).toHaveCount(1);
  await page.locator("a[data-cut]").last().click();
  await expect(player).toHaveAttribute("data-reel","5-8-60.0-5-2");
});

test("The printed scenes and original projects remain readable without scripts",async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});
  const page=await context.newPage();
  for(const lang of ["","/zh"]){
    await page.goto("http://127.0.0.1:4173"+lang+"/work/reel");
    const cards=page.locator("main article article");
    await expect(cards).toHaveCount(6);
    await expect(cards.last().locator("a").last()).toHaveAttribute("href",lang+"/formula-1/finish-camera");
    await expect(cards.first().locator("strong")).toContainText("10");
  }
  await context.close();
});

import {runInNewContext} from "node:vm";
import {readFile} from "node:fs/promises";
import {test,expect} from "./fixtures";
import {decodeDisplay,displayDefaults,displayInit,displayKey,displayOptions} from "../../lib/display-preferences";
import {siteCatalogue} from "../../lib/site-catalogue";

test("@logic the full catalogue covers every canonical published page",async()=>{
  const sitemap=await readFile("out/sitemap.xml","utf8"),destinations=new Set(siteCatalogue.map(item=>item.href.split("#")[0]));
  const paths=[...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match=>new URL(match[1]).pathname.replace(/^\/zh(?=\/|$)/,"")||"/");
  for(const path of paths)expect(destinations.has(path)).toBe(true);
  expect(new Set(siteCatalogue.map(item=>item.id)).size).toBe(siteCatalogue.length);
});

test("@logic display preferences are bounded, independently validated and applied before first paint",()=>{
  for(const value of [null,"{",JSON.stringify([]),"x".repeat(2050),JSON.stringify({style:"url(javascript:bad)",layout:"bad"})])expect(decodeDisplay(value)).toEqual(displayDefaults);
  for(const [key,values] of Object.entries(displayOptions))for(const value of values){const decoded=decodeDisplay(JSON.stringify({[key]:value,foreign:"ignored"}));expect(decoded[key as keyof typeof decoded]).toBe(value);expect(Object.keys(decoded).sort()).toEqual(Object.keys(displayDefaults).sort());}
  for(const blocked of [false,true]){const dataset:Record<string,string>={};runInNewContext(displayInit,{document:{documentElement:{dataset}},localStorage:{getItem:()=>{if(blocked)throw Error("blocked");return JSON.stringify({style:"glass",motion:"reduced",layout:"wide"});}}});expect(dataset.visualStyle).toBe(blocked?"signature":"glass");expect(dataset.motionChoice).toBe(blocked?"system":"reduced");}
});

for(const prefix of ["","/zh"]){
  test("The complete atlas searches both languages and retains PRISM "+(prefix||"en"),async({page})=>{
    await page.goto(prefix+"/work");await page.locator(".atlas-trigger").click();const atlas=page.locator("#site-atlas-dialog");
    await atlas.locator(".atlas-mode-bar button").nth(1).click();
    await expect(atlas.locator(".atlas-catalogue-grid > a")).toHaveCount(siteCatalogue.length);
    const query=atlas.locator('input[type="search"]');await query.fill(prefix?"Prism":"折光");
    await expect(atlas.locator(`.atlas-catalogue-grid a[href="${prefix}/gaming/gear-lab"]`)).toBeVisible();
    await query.fill("no-such-page-unique-query");await expect(atlas.locator(".atlas-catalogue-empty")).toBeVisible();
    await atlas.locator(".atlas-catalogue-empty button").click();await expect(atlas.locator(".atlas-catalogue-grid > a")).toHaveCount(siteCatalogue.length);
    await page.keyboard.press("Escape");await expect(page.locator(".atlas-trigger")).toBeFocused();
    await page.locator(".atlas-trigger").click();await atlas.locator(".atlas-mode-bar button").nth(1).click();await atlas.locator(`.atlas-catalogue-grid a[href="${prefix||"/"}"]`).click();await expect(page).toHaveURL(new RegExp(prefix?"/zh$":"/$"));await expect(atlas).not.toBeVisible();
  });

  test("Preferences survive reload, route/language changes and live motion toggles "+(prefix||"en"),async({page})=>{
    await page.setViewportSize({width:1440,height:1000});await page.goto(prefix||"/");
    await page.locator(".theme-menu > summary").click();await page.locator(".display-toggle").click();
    await page.locator('[data-style-choice="glass"]').click();
    for(const [key,value] of [["layout","wide"],["motion","reduced"],["transparency","reduced"],["text","large"],["navigation","click"]])await page.locator(`[data-display-setting="${key}"]`).selectOption(value);
    await expect(page.locator("html")).toHaveAttribute("data-visual-style","glass");await expect(page.locator(".cinematic-chapters")).not.toHaveAttribute("data-cinema","on");
    await expect(page.locator(".thread").nth(1)).toHaveCSS("transform","none");await expect(page.locator(".life-atmosphere")).toHaveCSS("transform","none");
    await page.reload();await expect(page.locator("html")).toHaveAttribute("data-motion-choice","reduced");
    await page.goto((prefix?"":"/zh")+"/life");await expect(page.locator("html")).toHaveAttribute("data-layout","wide");
    await page.locator(".theme-menu > summary").click();await page.locator(".display-toggle").click();await page.locator(".display-reset").click();
    await expect(page.locator("html")).toHaveAttribute("data-visual-style","signature");expect(JSON.parse(await page.evaluate(key=>localStorage.getItem(key)!,displayKey))).toEqual(displayDefaults);
  });
}

test("Hover crosses the header corridor; clicking keeps the menu open until dismissal",async({page})=>{
  await page.setViewportSize({width:1440,height:900});await page.goto("/work");const menu=page.locator('[data-mega="work"]');await menu.locator("summary").hover();await expect(menu).toHaveAttribute("open","");
  await page.locator(".site-header .brand").hover();await page.waitForTimeout(600);await expect(menu).toHaveAttribute("open","");
  await menu.locator(".mega-title").hover();await expect(menu).toHaveAttribute("open","");await menu.locator("summary").click();
  await page.mouse.move(1,880);await page.waitForTimeout(650);await expect(menu).toHaveAttribute("open","");
  await page.mouse.click(1,880);await expect(menu).not.toHaveAttribute("open","");
});

test("Click-only preference suppresses hover without losing keyboard opening",async({page})=>{
  await page.addInitScript(([key,value])=>localStorage.setItem(key,value),[displayKey,JSON.stringify({...displayDefaults,navigation:"click"})]);
  await page.goto("/work");const menu=page.locator('[data-mega="work"]');await menu.locator("summary").hover();await page.waitForTimeout(400);await expect(menu).not.toHaveAttribute("open","");
  await menu.locator("summary").press("Enter");await expect(menu).toHaveAttribute("open","");await menu.locator("summary").press("ArrowDown");await expect(menu.locator(".mega-overview")).toBeFocused();
  await page.keyboard.press("Escape");await expect(menu.locator("summary")).toBeFocused();
});

test("Desktop chapter controls reach every chapter and reduced motion restores all content",async({page})=>{
  await page.setViewportSize({width:1440,height:1000});await page.goto("/");const cinema=page.locator(".cinematic-chapters");await expect(cinema).toHaveAttribute("data-cinema","on");
  for(const [i,id] of ["work","formula-1","gaming","life"].entries()){await cinema.locator(".cinema-index a").nth(i).click();await expect(cinema).toHaveAttribute("data-active-chapter",id);await expect(cinema.locator(`.cinema-panel[data-chapter="${id}"]`)).not.toHaveAttribute("inert","");}
  await page.emulateMedia({reducedMotion:"reduce"});await expect(cinema).not.toHaveAttribute("data-cinema","on");await expect(cinema.locator(".cinema-panel[inert]")).toHaveCount(0);await expect(cinema.locator(".cinema-panel")).toHaveCount(4);
});

test("Mobile, enlarged text and no-script editions preserve the four complete chapters",async({page,browser})=>{
  await page.setViewportSize({width:390,height:844});await page.goto("/zh");await page.evaluate(()=>{document.documentElement.style.fontSize="125%";});await expect(page.locator(".cinematic-chapters")).not.toHaveAttribute("data-cinema","on");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
  for(const panel of await page.locator(".cinema-panel").all()){
    const art=await panel.locator(".cinema-art").boundingBox(),copy=await panel.locator(".cinema-copy").boundingBox(),media=await panel.locator(".cinema-art > :is(img,svg)").boundingBox();
    expect(art!.y+art!.height).toBeLessThanOrEqual(copy!.y+.5);expect(media!.y+media!.height).toBeLessThanOrEqual(art!.y+art!.height+.5);
  }
  await page.locator(".atlas-trigger").click();await page.locator(".atlas-mode-bar button").nth(1).click();expect(await page.locator(".site-atlas").evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
  const context=await browser.newContext({javaScriptEnabled:false});const plain=await context.newPage();await plain.goto("/zh");await expect(plain.locator(".cinema-panel")).toHaveCount(4);await expect(plain.locator('.cinema-panel a[href="/zh/gaming/gear-lab"]')).toBeVisible();await expect(plain.locator('.atlas-trigger')).toHaveAttribute("href","/zh/explore");await context.close();
});

test("Display settings sync across tabs and still work when storage is blocked",async({context,page})=>{
  await page.goto("/work");const other=await context.newPage();await other.goto("/zh/life");
  await page.locator(".theme-menu > summary").click();await page.locator(".display-toggle").click();await page.locator('[data-style-choice="editorial"]').click();
  await expect(other.locator("html")).toHaveAttribute("data-visual-style","editorial");
  await page.evaluate(()=>{Object.defineProperty(Storage.prototype,"setItem",{configurable:true,value:()=>{throw new DOMException("Blocked","SecurityError");}});});
  await page.locator('[data-style-choice="glass"]').click();await expect(page.locator("html")).toHaveAttribute("data-visual-style","glass");await expect(page.locator(".display-settings [role=status]")).toContainText("blocking storage");
  await expect(other.locator("html")).toHaveAttribute("data-visual-style","editorial");await other.close();
});

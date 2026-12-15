import { expect,test, type Page } from "./fixtures";
import {readFile} from "node:fs/promises";
import {discussionPath} from "../../lib/community";

test.use({reducedMotion:"reduce"});

async function catchFish(page:Page){
  const water=page.locator("[data-stage][class*=water]");
  const cast=water.locator("[data-cast]");
  await cast.click();
  await expect(water).toHaveAttribute("data-stage","bite");
  await cast.click();
  for(let i=0;i<48;i++){
    if(await water.getAttribute("data-stage")==="caught")break;
    const tension=await water.locator("progress").evaluate(el=>Number(el.parentElement!.previousElementSibling!.textContent?.match(/\d+/)?.[0]));
    if(tension>50)await water.getByRole("button",{name:"Release",exact:true}).click();
    else await cast.click();
  }
  await expect(water).toHaveAttribute("data-stage","caught");
}

test("A turn-based catch persists, exports art and follows a bilingual setup link",async({page})=>{
  const errors:string[]=[];
  page.on("pageerror",e=>errors.push(e.message));
  expect(discussionPath("/zh/gaming/tideglass")).toBe("/gaming/tideglass");
  await page.goto("/gaming/tideglass#cast=15");
  const deck=page.locator("[data-tide]");
  await expect(deck).toHaveAttribute("data-tide","15");
  await deck.getByRole("button",{name:"Turns"}).click();
  await catchFish(page);
  const png=page.waitForEvent("download");
  await deck.getByRole("button",{name:/PNG/}).click();
  const bytes=await readFile(await (await png).path());
  expect(bytes.readUInt32BE(16)).toBe(1200);
  expect(bytes.readUInt32BE(20)).toBe(788);
  await deck.getByRole("button",{name:/Share setup/}).click();
  await expect(deck.locator("input")).toHaveValue(/#cast=15$/);
  const record=page.waitForEvent("download");
  await page.getByRole("button",{name:/Back up guide/}).click();
  const book=JSON.parse(await readFile(await (await record).path(),"utf8"));
  expect(book.fish[15].count).toBe(1);
  await page.reload();
  await expect(deck.getByText(/Best .* cm/)).toBeVisible();
  await page.locator(".language-menu summary").click();
  await page.locator(".language-link").click();
  await expect(page).toHaveURL(/zh\/gaming\/tideglass#cast=15$/);
  await expect(deck).toHaveAttribute("data-tide","15");
  await expect(deck.getByText(/最长 .* cm/)).toBeVisible();
  await page.locator('#tide-guide input[type=file]').setInputFiles({name:"bad.json",mimeType:"application/json",buffer:Buffer.from("{}")});
  await expect(page.getByText(/文件格式不对/)).toBeVisible();
  await page.locator('#tide-guide input[type=checkbox]').check();
  await expect(page.locator('#tide-guide article')).toHaveCount(15);
  expect(errors).toEqual([]);
});

test("Real-time input respects pause, cancellation and an early strike",async({page})=>{
  await page.goto("/gaming/tideglass");
  const water=page.locator("[data-stage][class*=water]"),button=water.locator("[data-cast]");
  await button.click();await button.click();
  await expect(water).toHaveAttribute("data-stage","early");
  await button.click();await water.getByRole("button",{name:"Pause"}).click();
  await expect(button).toBeDisabled();
  await expect(page.locator("[data-tide] fieldset button").first()).toBeDisabled();
  await water.getByRole("button",{name:"Resume"}).click();
  await expect(water).toHaveAttribute("data-stage","bite",{timeout:9000});
  await button.press("Space");
  await expect(water).toHaveAttribute("data-stage","fight");
  await page.keyboard.down("Space");
  await expect.poll(()=>water.locator("progress").evaluate(el=>(el as HTMLProgressElement).value)).toBeGreaterThan(1);
  await page.keyboard.up("Space");
  await water.getByRole("button",{name:"End cast"}).click();
  await expect(button).toHaveText("Cast");
});

test("Chapter search recognises the other language and navigates in the current one",async({page})=>{
  await page.setViewportSize({width:390,height:844});
  for(const prefix of ["","/zh"]){
    await page.goto(prefix||"/");
    const menu=page.locator('[data-mega="gaming"]');
    await menu.locator('summary').click();
    const field=menu.locator('input[type=search]');
    await field.fill("no such entry");
    await expect(menu.getByRole("status")).toBeVisible();
    await field.fill(prefix?"Tidal Hours":"潮汐手记");
    await expect(menu.locator(".mega-groups a")).toHaveCount(1);
    await field.press("Enter");
    await expect(page).toHaveURL(new RegExp(prefix+"/gaming/tideglass$"));
    await menu.locator('summary').click();
    await expect(field).toHaveValue("");
  }
});

test("Game, guide and header remain within the viewport under large type",async({page})=>{
  for(const prefix of ["","/zh"]){
    await page.goto(prefix+"/gaming/tideglass#cast=11");
    await expect(page.locator("[data-tide]")).toHaveAttribute("data-tide","11");
    await page.evaluate(()=>document.documentElement.style.fontSize="125%");
    for(const width of [320,375,390,600,768,900,1024,1440,1920]){
      await page.setViewportSize({width,height:900});
      const issues=await page.locator("html,.site-header,[data-tide],[data-tide] fieldset,[data-tide] button,#tide-guide").evaluateAll(nodes=>nodes.filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.className));
      expect(issues,prefix+" "+width).toEqual([]);
    }
  }
});

test("No-script readers still have illustrated notes, source links and the two earlier releases",async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});
  const page=await context.newPage();
  for(const prefix of ["","/zh"]){
    await page.goto("http://127.0.0.1:4173"+prefix+"/gaming/tideglass");
    await expect(page.locator("#tide-guide article")).toHaveCount(16);
    await expect(page.locator("#tide-guide a").last()).toHaveAttribute("href",prefix+"/gaming/windows-and-chance");
    await page.goto("http://127.0.0.1:4173"+prefix+"/explore");
    await expect(page.locator("#reel-feature>a")).toHaveAttribute("href",prefix+"/work/reel");
    await expect(page.locator("#night-lines-feature>a")).toHaveAttribute("href",prefix+"/life/night-lines");
  }
  await context.close();
});

test("Pocket aquarium swaps the demo fish for catches and exports the chosen lighting",async({page})=>{
  await page.goto("/gaming/tideglass");
  await page.getByRole("button",{name:/Open aquarium/}).click();
  const tank=page.locator("canvas[height='675']");
  await expect(tank).toHaveAttribute("aria-label",/Apricot Sail.*Glass Chime/);
  await page.getByRole("button",{name:"Turns"}).click();
  await catchFish(page);
  await expect(tank).toHaveAttribute("aria-label","Apricot Sail");
  await page.getByRole("button",{name:"Amber",exact:true}).click();
  const download=page.waitForEvent("download");
  await page.getByRole("button",{name:/Save wallpaper/}).click();
  const bytes=await readFile(await (await download).path());
  expect(bytes.readUInt32BE(16)).toBe(1200);
  expect(bytes.readUInt32BE(20)).toBe(675);
});

test("A guide can be merged offline without double counting and setup links do not include records",async({page})=>{
  await page.goto("/zh/gaming/tideglass#cast=999");
  const deck=page.locator("[data-tide]");
  await expect(deck).toHaveAttribute("data-tide","0");
  const fish=Array(16).fill(null);
  fish[0]={count:7,best:30};
  const file={name:"guide.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify({version:1,fish}))};
  for(let i=0;i<2;i++)await page.locator('#tide-guide input[type=file]').setInputFiles(file);
  await expect(deck.getByText(/最长 30 cm/)).toBeVisible();
  await expect(page.locator("#tide-guide article").first()).toContainText("7 ×");
  await deck.getByRole("button",{name:"星落峡"}).click();
  await deck.getByRole("button",{name:"萤光"}).click();
  await expect(page).toHaveURL(/#cast=13$/);
  await page.reload();
  await expect(deck).toHaveAttribute("data-tide","13");
});

test("A moving aquarium freezes its current frame and resumes from there",async({page})=>{
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/gaming/tideglass");
  await page.getByRole("button",{name:/Open aquarium/}).click();
  const tank=page.locator("canvas[height='675']");
  await tank.scrollIntoViewIfNeeded();
  const read=()=>tank.evaluate(el=>(el as HTMLCanvasElement).toDataURL());
  const start=await read();
  await expect.poll(async()=>await read()!==start).toBe(true);
  const pause=page.getByRole("button",{name:"Pause swimming"});
  await pause.click();
  await expect(page.getByRole("button",{name:"Resume",exact:true})).toBeVisible();
  const still=await read();
  await page.waitForTimeout(180);
  expect(await read()===still).toBe(true);
  await page.getByRole("button",{name:"Resume",exact:true}).click();
  await expect.poll(async()=>await read()!==still).toBe(true);
});

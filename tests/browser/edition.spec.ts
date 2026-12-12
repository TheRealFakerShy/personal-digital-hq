import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures";
import { lifeNotes } from "../../lib/life-notes";

test.use({ reducedMotion: "reduce" });

test("Page map searches hidden studio previews, jumps and restores scroll", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/zh");
  await expect(page.locator(".atlas-glyph")).toBeVisible();
  await expect(page.locator(".page-map-button")).toBeVisible();
  const start = await page.evaluate(() => { window.scrollTo(0, 240); return scrollY; });
  await page.keyboard.press("Alt+j");
  const dialog = page.locator(".page-map"), input = dialog.getByRole("searchbox");
  await expect(input).toBeFocused();
  await input.fill("zzzzzz");
  await expect(dialog.locator("li")).toHaveCount(0);
  await input.fill("光子接力");
  await expect(dialog.locator("li")).toHaveCount(1);
  await input.press("Enter");
  await expect(dialog).not.toBeVisible();
  const summary = page.locator('[data-edition="library"] details[open] summary');
  await expect(summary).toContainText("光子接力");
  await expect(summary).toBeInViewport();
  await page.keyboard.press("Alt+j");
  await dialog.getByText("回到跳转前").click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(start);
  await page.locator(".page-map-button").click();
  await page.keyboard.press("Escape");
  await expect(page.locator(".page-map-button")).toBeFocused();
});

test("Reader restores both languages, paragraphs, Markdown links and local choices", async ({page})=>{
  await page.goto("/life#reading-pairs");
  const desk=page.locator("#reading-pairs"), sides=desk.locator("article");
  await expect(desk).toHaveJSProperty("open",true);
  await desk.locator("select").first().selectOption("1");
  await desk.getByRole("button",{name:"A Next paragraph"}).click();
  await desk.getByText("Compare A in both languages").click();
  await expect(sides.nth(1).locator("blockquote")).toHaveAttribute("lang","zh-CN");
  await desk.getByText("Swap sides").click();
  await expect(sides.first().getByRole("link")).toHaveAttribute("href","/zh/life/notes/after-the-line#note-paragraph-2");
  await desk.getByText("Save pair",{exact:false}).click();
  await expect(desk.getByLabel("Saved pairs")).toBeVisible();
  await desk.getByText("Share pair").click();
  const url=await desk.getByLabel("Passage link").inputValue();
  const text=await desk.locator("blockquote").allTextContents();
  await page.goto(url);
  await expect(desk.locator("blockquote")).toHaveText(text);
  const download=page.waitForEvent("download");
  await desk.getByText("Export excerpts").click();
  const content=await readFile(await (await download).path(),"utf8");
  for(const excerpt of text) expect(content).toContain(excerpt);
  expect(content).toContain("/zh/life/notes/after-the-line#note-paragraph-2");
  await desk.locator("select").first().selectOption("3");
  await desk.getByLabel("Saved pairs").selectOption("0");
  await expect(desk.locator("blockquote")).toHaveText(text);
  await desk.getByText("Remove pair").click();
  await expect(desk.getByLabel("Saved pairs")).toHaveCount(0);
});

test("Invalid links and unavailable storage still allow custom pairs and sharing",async({page})=>{
  await page.addInitScript(()=>{
    const get=Storage.prototype.getItem, set=Storage.prototype.setItem;
    Storage.prototype.getItem=function(k){if(k==="ljl-reading-pairs-v1")throw Error();return get.call(this,k);};
    Storage.prototype.setItem=function(k,v){if(k==="ljl-reading-pairs-v1")throw Error();set.call(this,k,v);};
  });
  await page.setViewportSize({width:320,height:740});
  await page.goto("/zh/life?pair=invalid#reading-pairs");
  const desk=page.locator("#reading-pairs");
  await expect(desk.locator("blockquote")).toHaveCount(2);
  await desk.locator("article select").first().selectOption(lifeNotes[0].slug);
  await desk.getByText("收藏本组").click();
  await expect(desk).toContainText("无法在本机保存");
  await desk.getByText("分享选段").click();
  const url = new URL(await desk.getByLabel("选段链接").inputValue());
  expect(url.searchParams.get("pair")).toContain("~");
  expect(url.hash).toBe("#reading-pairs");
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("All three layouts preserve current filtering and ordering",async({page})=>{
  await page.goto("/life");
  const journal=page.locator(".journal-browser"), cards=journal.locator(".journal-card:not([hidden])");
  await expect(cards).toHaveCount(lifeNotes.length);
  await journal.getByRole("searchbox").fill("Singapore");
  await journal.locator("#journal-order").selectOption("oldest");
  const visible=await cards.allTextContents();
  expect(visible.length).toBeGreaterThan(0);
  expect(visible.length).toBeLessThan(lifeNotes.length);
  for(const mode of ["Titles","Gallery","Summaries"]){
    const control=journal.getByRole("button",{name:mode,exact:true});
    await control.click();
    await expect(control).toHaveAttribute("aria-pressed","true");
    expect(await cards.allTextContents()).toEqual(visible);
  }
});

test("Static journal and studio links remain usable without scripting",async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});
  try{
    const page=await context.newPage();
    await page.goto("/life");
    await expect(page.locator(".page-map-button")).not.toBeVisible();
    await expect(page.locator(".edition-studios section a")).toHaveCount(10);
    await expect(page.locator(".journal-card")).toHaveCount(lifeNotes.length);
    await page.locator("#reading-pairs summary").click();
    await expect(page.locator("#reading-pairs article a").first()).toBeVisible();
  } finally {await context.close();}
});

test("All notes have a companion, with a direct route back to each original",async({page})=>{
  await page.goto("/zh/life/notes/one-centimetre-short");
  await page.locator(".note-pair a").click();
  const desk=page.locator("#reading-pairs");
  await expect(desk).toBeInViewport();
  await expect(desk.locator("article a").nth(1)).toHaveAttribute("href","/zh/life/notes/one-centimetre-short#note-paragraph-1");
  await expect(desk.locator("article a").first()).toHaveAttribute("href","/zh/life/notes/giving-an-idea-a-shape#note-paragraph-1");
});

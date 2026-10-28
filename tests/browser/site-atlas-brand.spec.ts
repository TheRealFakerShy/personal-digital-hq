import {readFile} from "node:fs/promises";
import {test,expect} from './fixtures';
import {atlasChapters,atlasIds} from '../../lib/site-atlas';
import {entryModes,participationRoutes} from '../../lib/brand-play';
import {routes} from '../../lib/site';
import {directoryItems} from '../../lib/content-directory';
import {readingItem} from '../../lib/reading-catalogue';
import {discussionPath} from '../../lib/community';
import {fieldReadingTrails} from '../../lib/field-reading-trails';
test('@logic atlas covers the seven existing chapters with complete localized entry and feature data',()=>{
 expect(atlasIds).toEqual(routes);
 for(const id of atlasIds){const chapter=atlasChapters[id];expect(chapter.groups.length).toBeGreaterThan(0);for(const locale of ['en','zh'] as const){expect(chapter[locale].every(Boolean)).toBe(true);for(const item of [...chapter.groups.flatMap(g=>g.links),chapter.feature]){expect(item.path.startsWith('/')).toBe(true);expect(item[locale].every(Boolean)).toBe(true);}}}
});
test('@logic participation paths contain distinct starting actions, observations and shared reading identity',()=>{
 expect(new Set(entryModes).size).toBe(3);
 for(const mode of entryModes)for(const locale of ['en','zh'] as const){const c=participationRoutes[mode][locale];expect(c.steps).toHaveLength(4);expect(new Set(c.steps).size).toBe(4);for(const value of [c.label,c.title,c.intro,c.question,c.measure])expect(value.trim().length).toBeGreaterThan(0);}
 const item=readingItem('brand-play')!;expect(item.path).toBe('/work/from-grid-to-bricks');expect(discussionPath('/zh'+item.path)).toBe(item.path);expect(directoryItems.find(i=>i.id==='brand-play')!.href).toBe(item.path);
 for(const stop of fieldReadingTrails.find(t=>t.id==='participation')!.stops)expect(readingItem(stop.id)).toBeDefined();
});
for(const prefix of ['', '/zh'])test(`Atlas opens as a modal, changes chapters, restores focus and preserves section navigation ${prefix||'en'}`,async({page})=>{
 await page.goto(prefix+'/work');const trigger=page.locator('.atlas-trigger'),atlas=page.locator('#site-atlas-dialog');
 await trigger.click();await expect(atlas).toBeVisible();expect(await atlas.evaluate(el=>el.matches(':modal'))).toBe(true);
 await expect(atlas.locator('.atlas-close')).toBeFocused();await expect(page.locator('.mega-disclosure[open]')).toHaveCount(0);
 await atlas.locator('.atlas-sidebar button').nth(2).click();await expect(atlas.locator('.atlas-pane')).toHaveAttribute('data-atlas-section','gaming');
 await page.keyboard.press('Control+k');await expect(page.locator('#quick-navigator')).not.toBeVisible();
 await page.keyboard.press('Escape');await expect(atlas).not.toBeVisible();await expect(trigger).toBeFocused();
 await trigger.click();await atlas.locator('.atlas-sidebar button').first().click();await atlas.locator('.atlas-feature').click();await expect(page).toHaveURL(new RegExp(prefix+'/work/negotiation-room/?$'));await expect(atlas).not.toBeVisible();
 await page.goto(prefix+'/work/from-grid-to-bricks');const studio=page.locator('.participation-studio');await studio.locator('.participation-modes button').nth(1).click();await expect(studio.locator('.participation-route:visible')).toHaveCount(1);await expect(studio.locator('[data-mode="build"]')).toBeVisible();
});
test('Atlas focus stays inside the dialog, narrow layouts remain bounded and content is reached without scripts',async({page,browser})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/zh/work');await page.locator('.atlas-trigger').click();const atlas=page.locator('#site-atlas-dialog');
 const rect=await atlas.boundingBox();expect(rect!.x).toBeGreaterThanOrEqual(0);expect(rect!.x+rect!.width).toBeLessThanOrEqual(390.01);expect(rect!.height).toBeLessThanOrEqual(844.01);
 for(let i=0;i<35;i++){await page.keyboard.press('Tab');expect(await atlas.evaluate(el=>el.contains(document.activeElement))).toBe(true);}
 await page.keyboard.press('Escape');await expect(page.locator('.atlas-trigger')).toBeFocused();
 const ctx=await browser.newContext({javaScriptEnabled:false});const plain=await ctx.newPage();await plain.goto('/zh/work');await plain.locator('.atlas-trigger').click();await expect(plain).toHaveURL(/\/zh\/explore\/?$/);await plain.goto('/zh/work/from-grid-to-bricks');await expect(plain.locator('.participation-route')).toHaveCount(3);await expect(plain.locator('.participation-modes button').first()).toBeDisabled();await ctx.close();
});

test('@logic every atlas destination resolves to an exported bilingual page and an existing anchor',async()=>{
 for(const chapter of Object.values(atlasChapters))for(const entry of [...chapter.groups.flatMap(g=>g.links),chapter.feature])for(const prefix of ['', '/zh']){
  const [path,hash]=entry.path.split('#'),html=await readFile(`out${prefix}${path}.html`,'utf8');
  expect(html.length).toBeGreaterThan(0);if(hash)expect(html).toContain(`id="${hash}"`);
 }
});

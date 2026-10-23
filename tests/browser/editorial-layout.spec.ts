import {test,expect} from "@playwright/test";
import {directoryItems,filterDirectory} from "../../lib/content-directory";
import {browseDirectory,directoryPage,directoryPageLinks,directoryPageSize} from "../../lib/directory-layout";
import {pillarChapterGroups,pillarChapters} from "../../lib/pillar-chapters";

test('@logic balanced browsing preserves every item and the authored order within each category',()=>{
 const before=JSON.stringify(directoryItems),balanced=browseDirectory(directoryItems);
 expect(balanced.map(item=>item.id).sort()).toEqual(directoryItems.map(item=>item.id).sort());
 expect(new Set(balanced.slice(0,6).map(item=>item.category)).size).toBe(6);
 for(const category of ['work','race','gaming','life','creative','tools'])expect(balanced.filter(i=>i.category===category).map(i=>i.id)).toEqual(directoryItems.filter(i=>i.category===category).map(i=>i.id));
 expect(JSON.stringify(directoryItems)).toBe(before);expect(browseDirectory([])).toEqual([]);
 for(const query of ['WASH','魔罩','遥测','Siemens'])expect(browseDirectory(filterDirectory('all',query)).map(i=>i.id).sort()).toEqual(filterDirectory('all',query).map(i=>i.id).sort());
});
test('@logic pagination covers the collection exactly once, clamps page state and exposes bounded page choices',()=>{
 const items=browseDirectory(directoryItems),all:string[]=[];let previous=0;
 for(let page=1;page<=directoryPage(items,1).pages;page++){const result=directoryPage(items,page);expect(result.page).toBe(page);expect(result.first).toBe(previous+1);expect(result.items.length).toBeLessThanOrEqual(directoryPageSize);expect(result.last-result.first+1).toBe(result.items.length);all.push(...result.items.map(i=>i.id));previous=result.last;}
 expect(all).toEqual(items.map(i=>i.id));expect(directoryPage([],99)).toEqual({items:[],page:1,pages:1,first:0,last:0,total:0});expect(directoryPage(items,Infinity).page).toBe(1);expect(directoryPage(items,-3).page).toBe(1);expect(directoryPage(items,1.9).page).toBe(1);expect(directoryPage(items,999).page).toBe(directoryPage(items,1).pages);
 for(let pages=1;pages<=100;pages++)for(let page=1;page<=pages;page++){const links=directoryPageLinks(pages,page),numbers=links.filter((n):n is number=>n!==null);expect(links.length).toBeLessThanOrEqual(9);expect(numbers).toContain(1);expect(numbers).toContain(pages);expect(numbers).toContain(page);expect(new Set(numbers).size).toBe(numbers.length);expect(numbers.every(n=>n>=1&&n<=pages)).toBe(true);expect([...numbers].sort((a,b)=>a-b)).toEqual(numbers);}
});
test('@logic chapter groups preserve all forty-four destinations, their global numbering and bilingual grouping',()=>{
 let total=0;for(const topic of ['work','formula-1','gaming','life'] as const){
 const en=pillarChapterGroups(topic,'en'),zh=pillarChapterGroups(topic,'zh');expect(en.map(g=>g.id)).toEqual(zh.map(g=>g.id));expect(new Set(en.map(g=>g.id)).size).toBe(en.length);
 for(const locale of ['en','zh'] as const){const groups=pillarChapterGroups(topic,locale),flattened=groups.flatMap(g=>g.chapters);expect(flattened.map(({id,label})=>({id,label}))).toEqual(pillarChapters(topic,locale));expect(flattened.map(c=>c.index)).toEqual(flattened.map((_,i)=>i));expect(groups.every(g=>g.label&&g.chapters.length)).toBe(true);}
 total+=pillarChapters(topic,'en').length;
 }expect(total).toBe(44);
});

test('Directory pagination, compact layout, filtering and keyboard destinations work together',async({page})=>{
 await page.goto('/zh/explore#content-library');const directory=page.locator('#content-library');await expect(directory.locator('.directory-grid>article')).toHaveCount(directoryPageSize);await directory.getByRole('button',{name:'紧凑列表',exact:true}).click();await expect(directory.locator('.directory-grid')).toHaveAttribute('data-view','compact');await directory.getByRole('button',{name:'下一页 →',exact:true}).click();await expect(directory.getByRole('button',{name:'第 2 页',exact:true})).toHaveAttribute('aria-current','page');await expect(directory.getByRole('region',{name:'目录结果'})).toBeFocused();await directory.getByRole('searchbox').fill('WASH');await expect(directory.locator('.directory-grid>article')).toHaveCount(1);await expect(directory.locator('.directory-pagination')).toHaveCount(0);await expect(directory.locator('.directory-grid')).toHaveAttribute('data-view','compact');
 await directory.getByRole('searchbox').fill('');await expect(directory.locator('.directory-grid>article')).toHaveCount(directoryPageSize);await expect(directory.getByRole('button',{name:'第 1 页',exact:true})).toHaveAttribute('aria-current','page');
});
for(const width of [390,768,2048])test(`Pillar modules share the hero content edges at ${width}px without overflowing`,async({page})=>{
 await page.setViewportSize({width,height:1100});
 for(const locale of ['en','zh'])for(const theme of ['light','dark'])for(const topic of ['work','formula-1','gaming','life']){
  await page.goto(`${locale==='zh'?'/zh':''}/${topic}`);await page.evaluate(theme=>document.documentElement.dataset.theme=theme,theme);await page.addStyleTag({content:'html{font-size:125%}'});
  const measured=await page.evaluate(()=>{const hero=document.querySelector<HTMLElement>('.pillar-hero')!,box=hero.getBoundingClientRect(),style=getComputedStyle(hero),left=box.left+parseFloat(style.paddingLeft),right=box.right-parseFloat(style.paddingRight);return {left,right,width:innerWidth,scroll:document.documentElement.scrollWidth,modules:[...document.querySelectorAll<HTMLElement>('.pillar>.pillar-chapter-index,.pillar>.reading-companion,.pillar>.media-shelf,.pillar>.case-comparison,.pillar>.project-fieldbook')].map(el=>({name:el.className,left:el.getBoundingClientRect().left,right:el.getBoundingClientRect().right}))};});
  expect(measured.scroll).toBeLessThanOrEqual(width+1);for(const frameBox of measured.modules){expect(Math.abs(frameBox.left-measured.left),`${locale}/${topic}/${theme} ${frameBox.name} left`).toBeLessThan(2);expect(Math.abs(frameBox.right-measured.right),`${locale}/${topic}/${theme} ${frameBox.name} right`).toBeLessThan(2);}
  await page.locator('.pillar-chapter-index>details>summary').click();await expect(page.locator('.pillar-chapter-groups')).toBeVisible();
 }
});

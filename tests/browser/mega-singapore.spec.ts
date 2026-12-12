import { test, expect } from './fixtures';
import { megaIds, megaPanels, megaPath } from '../../lib/mega-navigation';
import { singaporeScenes, singaporeTopics, filterSingaporeScenes } from '../../lib/singapore-chapter';
import { readingItem } from '../../lib/reading-catalogue';
import { discussionPath } from '../../lib/community';
import { lifeNotes, noteNext, relatedNotes } from '../../lib/life-notes';
import { filterJournal, journalTopic } from '../../lib/journal-filter';
test('@logic new chapter filters partition every scene and preserve registered reading and discussion identities',()=>{
 expect(new Set(singaporeScenes.map(s=>s.id)).size).toBe(singaporeScenes.length);
 expect(filterSingaporeScenes('all')).toHaveLength(singaporeScenes.length);
 expect(singaporeTopics.slice(1).flatMap(t=>filterSingaporeScenes(t)).map(s=>s.id).sort()).toEqual(singaporeScenes.map(s=>s.id).sort());
 for(const id of ['singapore-chapter','negotiation']){const item=readingItem(id)!;expect(item).toBeDefined();expect(discussionPath('/zh'+item.path)).toBe(item.path);}
 const conversation=lifeNotes.find(n=>n.motif==='conversation')!;expect(journalTopic(conversation)).toBe('learning');expect(noteNext(conversation)).toBe('/work/negotiation');expect(filterJournal(lifeNotes,'learning','听完')).toContain(conversation);
 const note=lifeNotes.find(n=>n.motif==='market')!;expect(journalTopic(note)).toBe('learning');expect(noteNext(note)).toBe('/work/negotiation');expect(filterJournal(lifeNotes,'learning','Bugis')).toContain(note);
});
test('@logic navigation keeps complete bilingual groups and same-locale destinations',()=>{
 for(const id of megaIds){const panel=megaPanels[id];const [groups,links]={work:[2,14],"formula-1":[2,15],gaming:[4,15],life:[11,24]}[id];expect(panel.groups).toHaveLength(groups);expect(panel.groups.flatMap(g=>g.links)).toHaveLength(links);for(const locale of ['en','zh'] as const){expect(panel[locale].every(Boolean)).toBe(true);for(const link of [...panel.groups.flatMap(g=>g.links),panel.feature]){expect(link[locale].every(Boolean)).toBe(true);expect(megaPath(locale,link.path)).toBe((locale==='zh'?'/zh':'')+link.path);}}}
});
for(const prefix of ['', '/zh'])test(`Mega disclosures support focus, Escape, single-open behaviour and touch-sized layouts ${prefix||'en'}`,async({page})=>{
 await page.goto(prefix+'/life/singapore');const nav=page.locator('.mega-navigation');
 const work=nav.locator('[data-mega="work"]'),life=nav.locator('[data-mega="life"]');
 await work.locator('summary').click();await expect(work).toHaveAttribute('open','');
 await life.locator('summary').click();await expect(work).not.toHaveAttribute('open','');await expect(life).toHaveAttribute('open','');
 await life.locator('summary').press('ArrowDown');await expect(life.locator('.mega-panel a').first()).toBeFocused();await page.keyboard.press('Escape');await expect(life).not.toHaveAttribute('open','');await expect(life.locator('summary')).toBeFocused();
 await page.setViewportSize({width:390,height:844});await work.locator('summary').click();const box=await work.locator('.mega-panel').boundingBox();expect(box!.x).toBeGreaterThanOrEqual(0);expect(box!.x+box!.width).toBeLessThanOrEqual(390);
 await work.locator('.mega-panel button').click();await expect(work).not.toHaveAttribute('open','');
 await life.locator('summary').click();await life.locator('.mega-panel .mega-overview').first().click();await expect(page).toHaveURL(new RegExp(prefix+'/life/?$'));await expect(page.locator('.mega-disclosure[open]')).toHaveCount(0);await page.goto(prefix+'/life/singapore');
 const filters=page.locator('.singapore-filters button');await filters.last().click();await expect(page.locator('.singapore-scene:visible')).toHaveCount(filterSingaporeScenes('making').length);await filters.first().click();await expect(page.locator('.singapore-scene:visible')).toHaveCount(singaporeScenes.length);
});
test('Fine-pointer hover opens the navigation and travelling into the panel preserves it',async({page})=>{
 await page.goto('/work');await page.locator('.mega-item').first().hover();const detail=page.locator('[data-mega="work"]');await expect(detail).toHaveAttribute('open','');await detail.locator('.mega-panel .mega-title').hover();await expect(detail).toHaveAttribute('open','');await page.locator('.site-header .brand').hover();await expect(detail).toHaveAttribute('open','');await page.mouse.move(1,880);await expect(detail).not.toHaveAttribute('open','');
});
test('Native disclosure links and all Singapore chapters remain readable without JavaScript',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.goto('/zh/life/singapore');const menu=page.locator('[data-mega="life"]');await menu.locator('summary').click();await expect(menu.locator('.mega-panel')).toBeVisible();await expect(page.locator('.singapore-scene')).toHaveCount(singaporeScenes.length);await expect(page.locator('.singapore-filters button').first()).toBeDisabled();await context.close();
});

test('Integrated section triggers close on a second activation and retain native exclusive opening', async({page})=>{
 await page.goto('/zh/life');
 const work=page.locator('[data-mega="work"]'), life=page.locator('[data-mega="life"]');
 await work.locator('summary').press('Enter');await expect(work).toHaveAttribute('open','');
 await work.locator('summary').press('Enter');await expect(work).not.toHaveAttribute('open','');
 await life.locator('summary').press('Space');await expect(life).toHaveAttribute('open','');
 await life.locator('summary').press('ArrowDown');await expect(life.locator('.mega-overview')).toBeFocused();
 await page.keyboard.press('Escape');await expect(life.locator('summary')).toBeFocused();
 await life.locator('summary').click();await page.locator('.theme-menu > summary').click();await expect(life).not.toHaveAttribute('open','');await expect(page.locator('.theme-menu')).toHaveAttribute('open','');
});
test('The native menu remains exclusive and reaches the chapter without scripts',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.goto('/life');
 await page.locator('[data-mega="work"] summary').click();await page.locator('[data-mega="life"] summary').click();
 await expect(page.locator('.mega-disclosure[open]')).toHaveCount(1);await expect(page.locator('[data-mega="life"] .mega-panel')).toHaveCSS('transform','none');await page.locator('[data-mega="life"] .mega-overview').click();await expect(page).toHaveURL(/\/life\/?$/);await context.close();
});

test('@logic editorial note continuations exclude the current article, resolve to published notes and retain a three-note limit',()=>{
 for(const note of lifeNotes){const next=relatedNotes(note);expect(next).toHaveLength(Math.min(3,lifeNotes.length-1));expect(new Set(next.map(n=>n.slug)).size).toBe(next.length);for(const item of next){expect(item.slug).not.toBe(note.slug);expect(lifeNotes).toContain(item);}}
 const current=lifeNotes.find(n=>n.motif==='conversation')!;
 expect(relatedNotes(current).map(n=>n.motif)).toEqual(['market','questions','tower']);
 expect(relatedNotes(current,[current])).toEqual([]);
 const other=lifeNotes.find(n=>n.motif==='air')!;expect(relatedNotes(current,[current,other])).toEqual([other]);
});

import {test,expect} from '@playwright/test';
import {projectRoutes,routeTopics,filterProjectRoutes,projectRouteFromHash} from '../../lib/project-routes';
import {lifeNotes,noteNext} from '../../lib/life-notes';
import {readingItem} from '../../lib/reading-catalogue';
import {discussionPath} from '../../lib/community';
import {filterSingaporeScenes} from '../../lib/singapore-chapter';

test('@logic project routes partition by question and match bilingual mixed-keyword queries',()=>{
 expect(new Set(projectRoutes.map(p=>p.id)).size).toBe(projectRoutes.length);
 expect(routeTopics.slice(1).flatMap(topic=>filterProjectRoutes(topic,'')).map(p=>p.id).sort()).toEqual(projectRoutes.map(p=>p.id).sort());
 expect(filterProjectRoutes('all','  Citi 单车  ').map(p=>p.id)).toEqual(['bike']);
 expect(filterProjectRoutes('all','ＣＵＳＤ 学校').map(p=>p.id)).toEqual(['school']);
 expect(filterProjectRoutes('all','Ｆ１').map(p=>p.id)).toContain('brand');
 expect(filterProjectRoutes('delivery','Citi 单车')).toEqual([]);
 expect(filterProjectRoutes('all','no-such-project')).toEqual([]);
 expect(filterProjectRoutes('all','   ')).toHaveLength(projectRoutes.length);
 for(const p of projectRoutes){expect(p.steps).toHaveLength(3);expect(new Set(p.steps.map(s=>s.path)).size).toBe(3);for(const locale of ['en','zh'] as const){expect(Object.values(p[locale]).every(s=>s.trim().length>0)).toBe(true);for(const step of p.steps){expect(step.path.startsWith('/')).toBe(true);expect(step[locale].every(Boolean)).toBe(true);}}}
});
test('@logic project deep links accept only known route identifiers',()=>{
 for(const p of projectRoutes)expect(projectRouteFromHash('#path-'+p.id)).toBe(p.id);
 for(const hash of ['','#work-case-connections','#path-unknown','#path-__proto__','#path-kopi&x=1','#path-kopi%20','#path-'+ 'a'.repeat(100)])expect(projectRouteFromHash(hash)).toBeNull();
});
test('@logic the recent NUS note shares its reading identity and returns to the project routes',()=>{
 const note=lifeNotes.find(n=>n.slug==='what-to-build-with-stronger-tools')!;
 expect(readingItem('note-'+note.slug)?.path).toBe(note.href);expect(discussionPath('/zh'+note.href)).toBe(note.href);expect(noteNext(note)).toBe('/work#work-case-connections-title');
 expect(filterSingaporeScenes('making').some(s=>s.path===note.href)).toBe(true);
});
for(const prefix of ['', '/zh'])test(`Project filters, search, history and deep links preserve a usable selection ${prefix||'en'}`,async({page})=>{
 await page.goto(prefix+'/work#path-service');const desk=page.locator('.project-route-desk');await expect(desk).toHaveAttribute('data-enhanced','true');await expect(desk.locator('#path-service')).toBeVisible();
 const input=desk.locator('input');await input.fill('Citi 单车');await expect(desk.locator('.route-desk-rail a')).toHaveCount(1);await expect(desk.locator('#path-bike')).toBeVisible();await desk.locator('.route-desk-rail a').click();await expect(input).toHaveValue('Citi 单车');
 await input.fill('no-such-project');await expect(desk.locator('.route-desk-empty')).toBeVisible();await desk.locator('.route-desk-empty button').click();await expect(desk.locator('.route-desk-rail a')).toHaveCount(projectRoutes.length);
 await desk.locator('a[href="#path-brand"]').click();await expect(desk.locator('#path-brand')).toBeVisible();await page.goBack();await expect(desk.locator('#path-bike')).toBeVisible();
});

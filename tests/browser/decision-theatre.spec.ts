import {test,expect} from './fixtures';
import {theatreData,theatreGoals,theatreActions,theatreMetric,theatreRanking,theatreReview,theatreReport,theatreSummary,newTheatreRun,selectTheatreGoal,selectTheatreOutlet,type TheatreRun} from '../../lib/decision-theatre';
import {readingCatalogue,readingItem} from '../../lib/reading-catalogue';
import {fieldReadingTrails} from '../../lib/field-reading-trails';
import {readFile} from 'node:fs/promises';

test('@logic three episode lenses lead with the intended distinct source samples',()=>{
  expect(theatreRanking('service')[0].id).toBe('KL04');expect(theatreRanking('waste')[0].id).toBe('SG14');expect(theatreRanking('labour')[0].id).toBe('SG24');
  for(const outlet of theatreData.outlets){const row=outlet.weeks.at(-1)!;expect(theatreMetric(outlet,'service')).toBeCloseTo(row.complaints/row.transactions*1000,10);expect(theatreMetric(outlet,'waste')).toBeCloseTo(row.wasteCost/row.sales*100,10);expect(theatreMetric(outlet,'labour')).toBeCloseTo(row.sales/row.hours,10);}
});
test('@logic metric gaps remain unknown rather than zero and rankings do not mutate source',()=>{
  const before=JSON.stringify(theatreData);for(const goal of theatreGoals)theatreRanking(goal);expect(JSON.stringify(theatreData)).toBe(before);
  const outlet=structuredClone(theatreData.outlets[0]);outlet.weeks.at(-1)!.transactions=0;expect(theatreMetric(outlet,'service')).toBeNull();outlet.weeks.at(-1)!.sales=Infinity;expect(theatreMetric(outlet,'labour')).toBeNull();expect(theatreMetric({...outlet,weeks:[]},'waste')).toBeNull();
});
test('@logic every goal, sample, action and language yields a traceable review without a fabricated outcome',()=>{
  for(const goal of theatreGoals)for(const outlet of theatreData.outlets)for(const action of theatreActions)for(const locale of ['en','zh'] as const){
    const run={goal,outletId:outlet.id,action,opened:['trend','rows'] as TheatreRun['opened'],note:'My reason / 我的理由'};const report=theatreReport(run,locale)!;
    expect(report.outlet.id).toBe(outlet.id);expect(report.goal).toBe(goal);expect(report.action).toBe(action);expect(report.source.week).toBe('2026-08-30');expect(report.source.sha256).toHaveLength(64);expect(report.sampleRank).toBeGreaterThan(0);expect(report.sampleRank).toBeLessThanOrEqual(3);expect(report.actionReview.length).toBeGreaterThan(20);expect(theatreSummary(run,locale)).toContain(run.note);expect(report).not.toHaveProperty('profit');expect(report).not.toHaveProperty('score');
  }
});
test('@logic reopening a selected outlet preserves reasoning; changing outlet clears dependent choices',()=>{
  const run:TheatreRun={goal:'service',outletId:'KL04',action:'hours',opened:['trend'],note:'Keep my reason'};
  expect(selectTheatreOutlet(run,'KL04')).toBe(run);expect(selectTheatreOutlet(run,'not-real')).toBe(run);
  const changed=selectTheatreOutlet(run,'SG14');expect(changed).toMatchObject({outletId:'SG14',action:null,opened:[],note:''});expect(run.note).toBe('Keep my reason');
});
test('@logic changing the focus clears the old action and reasoning but preserves material history',()=>{
  const run:TheatreRun={goal:'service',outletId:'KL04',action:'request',opened:['limits'],note:'Prior focus'};expect(selectTheatreGoal(run,'service')).toBe(run);expect(selectTheatreGoal(run,'waste')).toMatchObject({goal:'waste',outletId:'KL04',action:null,note:'',opened:['limits']});
});
test('@logic incomplete runs cannot export and report normalisation leaves the original run untouched',()=>{
  const empty=newTheatreRun();expect(theatreReview(empty,'zh')).toBeNull();expect(theatreReport(empty,'en')).toBeNull();expect(theatreSummary(empty,'en')).toBeNull();
  const run:TheatreRun={goal:'service',outletId:'KL04',action:'request',opened:['trend','trend','rows'],note:'字'.repeat(300)};const report=theatreReport(run,'zh')!;expect(report.opened).toEqual(['trend','rows']);expect(report.note).toHaveLength(280);expect(run.note).toHaveLength(300);expect(run.opened).toHaveLength(3);
});
test('@logic reset creates independent state and all new reading stops resolve without duplicate IDs',()=>{
  const a=newTheatreRun(),b=newTheatreRun();a.opened.push('trend');expect(b.opened).toEqual([]);expect(new Set(readingCatalogue.map(item=>item.id)).size).toBe(readingCatalogue.length);expect(readingItem('decision-theatre')?.path).toBe('/work/decision-theatre');for(const trail of fieldReadingTrails)for(const stop of trail.stops)expect(readingItem(stop.id)).toBeTruthy();
});

async function finish(page:import('@playwright/test').Page,prefix:string){await page.goto(prefix+'/work/decision-theatre');await page.locator('.theatre-primary').click();await expect(page.locator('#theatre-stage-title')).toBeFocused();await page.locator('.theatre-outlet button').first().click();await page.locator('.theatre-stage-actions .theatre-primary').click();await page.locator('.theatre-evidence-tabs button').first().click();await expect(page.locator('.theatre-evidence-body:visible table')).toHaveCount(1);await page.locator('.theatre-stage-actions .theatre-primary').click();await page.locator('.theatre-action-choices button').first().click();await page.locator('.theatre-note textarea').fill('A local reason / 本页的理由');await page.locator('.theatre-stage-actions .theatre-primary').click();}
for(const prefix of ['', '/zh'])test(`Complete episode, lens comparison, report and replay ${prefix||'en'}`,async({page})=>{
  await finish(page,prefix);await expect(page.locator('.theatre-stage')).toHaveAttribute('data-stage','review');await expect(page.locator('.theatre-review-grid blockquote')).toContainText('本页的理由');
  await page.locator('.theatre-lenses button').nth(1).click();await expect(page.locator('.theatre-counterfactual li').first()).toContainText('River Valley');
  const downloading=page.waitForEvent('download');await page.locator('.theatre-export button').nth(1).click();const file=await downloading;const report=JSON.parse(await readFile((await file.path())!,'utf8'));expect(report.outlet.id).toBe('KL04');expect(report.note).toContain('本页的理由');expect(report.source.week).toBe('2026-08-30');
  await page.locator('.theatre-export button').last().click();await expect(page.locator('.theatre-stage')).toHaveAttribute('data-stage','brief');
});
test('Revisiting the same outlet retains the note; switching outlet requires a fresh action',async({page})=>{
  await finish(page,'/zh');await page.locator('.theatre-export button').nth(2).click();await page.locator('.theatre-outlet button').first().click();await page.locator('.theatre-stage-actions .theatre-primary').click();await page.locator('.theatre-stage-actions .theatre-primary').click();await expect(page.locator('.theatre-note textarea')).toHaveValue(/本页的理由/);
  await page.locator('.theatre-stage-actions button').first().click();await page.locator('.theatre-stage-actions button').first().click();await page.locator('.theatre-outlet button').nth(1).click();await page.locator('.theatre-stage-actions .theatre-primary').click();await page.locator('.theatre-stage-actions .theatre-primary').click();await expect(page.locator('.theatre-note textarea')).toHaveValue('');await expect(page.locator('.theatre-stage-actions .theatre-primary')).toBeDisabled();
});
test('Clipboard rejection exposes the same report text and changing stage clears old feedback',async({page})=>{
  await finish(page,'');await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('denied');}}}));await page.locator('.theatre-export button').first().click();await expect(page.locator('.theatre-copy-fallback textarea')).toHaveValue(/My reasoning: A local reason/);await page.locator('.theatre-export button').nth(2).click();await expect(page.locator('.theatre-copy-fallback')).toHaveCount(0);
});
test('No-script reading keeps all evidence and the original source route',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.goto('http://127.0.0.1:4173/zh/work/decision-theatre');await expect(page.locator('.theatre-primary')).toBeDisabled();await page.locator('.theatre-script>summary').click();await expect(page.locator('.theatre-script>section')).toHaveCount(3);await page.locator('.theatre-script>section details>summary').first().click();await expect(page.locator('.theatre-script>section').first().locator('table')).toHaveCount(2);await expect(page.locator('.theatre-script>a')).toHaveAttribute('href','/zh/work/kopi-and-co');await context.close();
});
for(const width of [390,768,1440])test(`Theatre and portal reflow at ${width}px in both languages and themes`,async({page})=>{
  await page.setViewportSize({width,height:1000});await page.emulateMedia({reducedMotion:'reduce'});
  for(const prefix of ['', '/zh'])for(const theme of ['light','dark']){await page.addInitScript(value=>localStorage.setItem('ronaldo-theme',value),theme);await finish(page,prefix);await page.evaluate(()=>document.documentElement.style.fontSize='125%');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await page.goto(prefix+'/explore');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);}
});

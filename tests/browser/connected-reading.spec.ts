import { test,expect } from './fixtures';
import {decodeReadingList} from '../../lib/reading-list';
import {concepts,conceptFromHash,readingTrails} from '../../lib/connections';
import {validConceptHash} from '../../lib/concept-location';

const race='/formula-1/the-cost-of-a-stop';

test('Concept selection supports keyboard, history, reload, localized URLs and exact passage handoff',async({page})=>{
  await page.goto('/explore');
  const choice=page.locator('.concept-controls button').nth(2);await expect(choice).toBeEnabled();await choice.focus();await expect(choice).toBeFocused();await page.keyboard.press('Space');
  await expect(page).toHaveURL('/explore#concept=uncertainty');await expect(page.locator('.concept-definition h3')).toHaveText('Uncertainty');await expect(page.locator('.concept-connections a')).toHaveCount(2);
  await page.locator('.concept-controls button').nth(4).click();await page.goBack();await expect(choice).toHaveAttribute('aria-pressed','true');
  await page.reload();await expect(choice).toHaveAttribute('aria-pressed','true');
  await page.locator('.language-menu summary').click();await page.locator('.language-link').click();
  await expect(page).toHaveURL('/zh/explore#concept=uncertainty');await expect(page.locator('.concept-definition h3')).toHaveText('不确定性');
  await page.locator('.concept-connections a[data-signal="formula-1"]').click();
  await expect(page).toHaveURL('/zh'+race+'#decision-title');
  await expect.poll(()=>page.locator('#decision-title').evaluate(e=>e.getBoundingClientRect().top>document.querySelector('.reading-guide')!.getBoundingClientRect().bottom-2)).toBe(true);
});

test('Native article explanations link the current context to a different case and back to the map',async({page})=>{
  await page.goto('/gaming/windows-and-chance');
  const idea=page.locator('.article-concept-grid details').filter({has:page.locator('summary',{hasText:'Uncertainty'})});
  await idea.locator('summary').click();await expect(idea.locator('.concept-here')).toContainText('cumulative chance');
  await expect(idea.locator('li a')).toHaveAttribute('href',race+'#decision-title');
  await idea.locator('.concept-atlas-link').click();await expect(page).toHaveURL('/explore#concept=uncertainty');
  await expect(page.locator('.concept-definition h3')).toHaveText('Uncertainty');
});

test('Explicit saves persist across routes, reload and languages, with stable focus on removal',async({page})=>{
  await page.goto('/work/kopi-and-co');await page.locator('.save-reading button').click();await expect(page.locator('.save-reading button')).toHaveAttribute('aria-pressed','true');
  await page.locator('.footer-atlas').click();await expect(page.locator('.reading-list output')).toHaveText('01');
  await page.reload();await expect(page.locator('.reading-list li[data-saved]')).toHaveCount(1);
  await page.locator('.language-menu summary').click();await page.locator('.language-link').click();
  await expect(page.locator('.reading-list output')).toHaveText('01');
  const remove=page.locator('.reading-list li[data-saved] button');await remove.focus();await page.keyboard.press('Enter');
  await expect(page.locator('.reading-list output')).toHaveText('00');await expect(page.locator('.reading-list li').first().locator('button')).toBeFocused();
  expect(await page.evaluate(()=>localStorage.getItem('ronaldo-reading-list-v1'))).toBe('[]');
});

test('Saved stories synchronize between tabs and handle storage clearing',async({context,page})=>{
  await page.goto('/explore');const other=await context.newPage();await other.goto('/zh/explore');
  await page.locator('.reading-list li').first().locator('button').click();await expect(other.locator('.reading-list output')).toHaveText('01');
  await other.evaluate(()=>localStorage.clear());await expect(page.locator('.reading-list output')).toHaveText('00');await other.close();
});

test('Storage denial retains in-session saving and communicates the limitation',async({context,page})=>{
  await context.addInitScript(()=>{for(const name of ['getItem','setItem'] as const){const original=Storage.prototype[name];Object.defineProperty(Storage.prototype,name,{value:function(key:string,...args:string[]){if(key==='ronaldo-reading-list-v1')throw new DOMException('blocked','SecurityError');return Reflect.apply(original,this,[key,...args]);}});}});
  await page.goto('/gaming/windows-and-chance');await page.locator('.save-reading button').click();await expect(page.locator('.save-reading [role="status"]')).toContainText('this page session');
  await page.locator('.footer-atlas').click();await expect(page.locator('.reading-list output')).toHaveText('01');
  await page.reload();await expect(page.locator('.reading-list output')).toHaveText('00');
});

test('No JavaScript retains native definitions, both trails and all real article links',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();
  await page.goto('http://127.0.0.1:4173/explore');await expect(page.locator('.concept-static details')).toHaveCount(5);await expect(page.locator('.reading-trail-grid li')).toHaveCount(6);
  await page.locator('.concept-static details').last().locator('summary').click();await expect(page.locator('.concept-static details').last().locator('p')).toBeVisible();
  await expect(page.locator('.reading-list button').first()).toBeDisabled();
  await page.goto('http://127.0.0.1:4173/zh/gaming/windows-and-chance');await page.locator('.article-concept-grid summary').first().click();await expect(page.locator('.article-concept-grid details').first().locator('.concept-here')).toBeVisible();await context.close();
});

test('Reading list codec and concept locations reject unknown, malformed and oversized input',()=>{
  for(const raw of ['', '{}','null','{bad','["x"]','x'.repeat(3000)]) expect(decodeReadingList(raw)).toEqual([]);
  expect(decodeReadingList('["work","gaming","work",null,{},"unknown"]')).toEqual(['work','gaming']);
  for(const concept of concepts) expect(validConceptHash('#concept='+concept.id)).toBe('#concept='+concept.id);
  for(const hash of ['#concept=unknown','#concept=evidence&redirect=evil','#reading-list','']) expect(conceptFromHash(hash).id).toBe('constraints');
  expect(readingTrails.every(trail=>new Set(trail.stops.map(x=>x.kind)).size===3)).toBe(true);
});

for(const prefix of ['', '/zh']) for(const theme of ['light','dark']) test(`Connected reading fits ${prefix||'en'} ${theme}, including expanded explanations`,async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  for(const route of ['/explore','/work/kopi-and-co',race,'/gaming/windows-and-chance']) {
    await page.goto(prefix+route);await expect(page.locator('[data-theme-option="auto"]')).toBeEnabled();await page.locator('.theme-menu summary').click();await page.locator(`[data-theme-option="${theme}"]`).click();await page.keyboard.press('Escape');
    if(route==='/explore') await page.locator('.concept-controls button').nth(5).click();else await page.locator('.article-concept-grid summary').first().click();
    for(const width of [360,390,768,1024,1440]) {await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);}
  }
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto(prefix+'/explore');await expect(page.locator('.concept-wire.is-active').first()).toHaveCSS('animation-name','none');expect(errors).toEqual([]);
});

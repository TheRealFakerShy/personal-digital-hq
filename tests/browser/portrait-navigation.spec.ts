import {readFileSync} from 'node:fs';
import {expect,test} from './fixtures';
import {navigationEntries,normalizeQuery,searchNavigation} from '../../lib/quick-navigation';
import {portraitFromHash,portraitIds} from '../../lib/portrait';

test('Perspective controls support keyboard, Back, reload and safe deep links',async({page})=>{
  await page.goto('/about');
  const studio=page.locator('.portrait-studio');
  await expect(studio).toHaveAttribute('data-enhanced','true');
  await page.locator('#portrait-gaming').focus();await page.keyboard.press('Space');
  await expect(page).toHaveURL('/about#portrait-gaming');await expect(page.locator('.portrait-panel:visible h3')).toContainText('Prepare well');
  await page.locator('#portrait-life').click();await page.goBack();
  await expect(studio).toHaveAttribute('data-lens','gaming');await page.reload();await expect(studio).toHaveAttribute('data-lens','gaming');
  await page.goto('/about#portrait-unknown');await expect(studio).toHaveAttribute('data-lens','work');
});

test('A chosen portrait survives language switching and hands off to an exact experiment',async({page})=>{
  await page.goto('/about#portrait-gaming');await expect(page.locator('#portrait-gaming')).toHaveAttribute('aria-pressed','true');
  await page.locator('.language-menu summary').click();await page.locator('.language-link').click();
  await expect(page).toHaveURL('/zh/about#portrait-gaming');await expect(page.locator('#portrait-panel-gaming')).toBeVisible();
  await page.locator('#portrait-panel-gaming .portrait-links a').last().click();
  await expect(page).toHaveURL('/zh/gaming/windows-and-chance#probability-title');
  await expect.poll(()=>page.locator('#probability-title').evaluate(e=>e.getBoundingClientRect().top>document.querySelector('.reading-guide')!.getBoundingClientRect().bottom-2)).toBe(true);
});

test('Home introductions lead directly to their matching portrait perspective',async({page})=>{
  await page.goto('/zh');await page.locator('.portrait-invitation a').last().click();
  await expect(page).toHaveURL('/zh/about#portrait-life');await expect(page.locator('.portrait-studio')).toHaveAttribute('data-lens','life');
});

test('Quick navigation has native modal focus, keyboard results, Escape and repeatable shortcuts',async({page})=>{
  await page.goto('/');await page.keyboard.press('Control+k');
  const dialog=page.getByRole('dialog'),input=page.locator('#navigator-query');
  await expect(dialog).toBeVisible();await expect(input).toBeFocused();await expect(page.locator('html')).toHaveCSS('overflow','hidden');
  await input.fill('碧空之心');await page.keyboard.press('ArrowDown');await expect(page.locator('.navigator-results a').first()).toBeFocused();
  await page.keyboard.press('ArrowUp');await expect(input).toBeFocused();
  for(let i=0;i<12;i++){await page.keyboard.press('Tab');expect(await dialog.evaluate(d=>d.contains(document.activeElement))).toBe(true);}
  await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();await expect(page.locator('html')).not.toHaveCSS('overflow','hidden');await expect(page.locator('.navigator-trigger')).toBeFocused();
  await page.keyboard.press('Meta+k');await expect(input).toBeFocused();await expect(input).toHaveValue('');
  await page.locator('.navigator-close').click();await expect(dialog).not.toBeVisible();
});

test('Cross-language queries reach the CV, concepts and a real experiment without query persistence',async({page})=>{
  await page.goto('/about');await page.locator('.navigator-trigger').click();
  const input=page.locator('#navigator-query');await input.fill('中文简历');await expect(page.locator('.navigator-results a').first()).toHaveAttribute('href','/cv/chinese');
  await input.fill('uncertainty');await expect(page.locator('.navigator-results a').first()).toHaveAttribute('href','/explore#concept=uncertainty');
  await input.fill('probability lab');await input.press('Enter');
  await expect(page).toHaveURL('/gaming/windows-and-chance#probability-title');await expect(page.getByRole('dialog')).not.toBeVisible();
  await page.keyboard.press('Control+k');await expect(input).toHaveValue('');await expect(input).toBeFocused();
  await input.fill('no-result-12345');await expect(page.locator('.navigator-empty')).toBeVisible();await expect(page.locator('#navigator-count')).toContainText('0 results');
  expect(await page.evaluate(()=>Object.keys(localStorage).some(key=>/navigator|query|search/.test(key)))).toBe(false);
  await page.locator('.navigator-empty a').click();await expect(page).toHaveURL('/explore');
});

test('Portrait pointer depth is bounded and immediately removed for reduced motion',async({page})=>{
  await page.setViewportSize({width:1440,height:1000});await page.goto('/about#portrait');
  const stage=page.locator('.portrait-stage');await stage.scrollIntoViewIfNeeded();const box=(await stage.boundingBox())!;
  await page.mouse.move(box.x+box.width*.8,box.y+box.height*.7);
  await expect.poll(()=>stage.evaluate(e=>(e as HTMLElement).style.getPropertyValue('--portrait-x'))).not.toBe('');
  await page.emulateMedia({reducedMotion:'reduce'});await expect.poll(()=>stage.evaluate(e=>(e as HTMLElement).style.getPropertyValue('--portrait-x'))).toBe('');
  await expect(page.locator('.portrait-optics')).toHaveCSS('transform','none');
  await page.locator('#portrait-life').click();await expect(page.locator('#portrait-panel-life')).toHaveCSS('animation-name','none');
});

test('Without JavaScript all perspectives and the native Explore fallback remain available',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();
  await page.goto('http://127.0.0.1:4173/zh/about');
  await expect(page.locator('.portrait-panel:visible')).toHaveCount(4);await expect(page.locator('.portrait-controls button').first()).toBeDisabled();
  await page.locator('.navigator-trigger').click();await expect(page).toHaveURL('http://127.0.0.1:4173/zh/explore');
  await context.close();
});

test('Navigation inventory resolves every localized route and section and ranks literal bilingual queries',()=>{
  for(const locale of ['en','zh'] as const){
    const entries=navigationEntries(locale);expect(new Set(entries.map(e=>e.id)).size).toBe(entries.length);
    for(const entry of entries){const [path,hash]=entry.href.split('#');const html=readFileSync('out'+(path==='/'?'/index':path)+'.html','utf8');if(hash&&!hash.startsWith('concept='))expect(html,entry.href).toContain(`id="${hash}"`);if(hash?.startsWith('concept='))expect(html).toContain('id="concept-atlas-title"');}
    expect(searchNavigation(entries,'中文简历')[0].href).toContain('/cv/chinese');
    expect(searchNavigation(entries,'Skyfrond')[0].href).toContain('/gaming/windows-and-chance');
    expect(searchNavigation(entries,'résumé').map(entry=>entry.id)).toEqual(expect.arrayContaining(['cv-english','cv-chinese']));expect(searchNavigation(entries,'[<script>.*')).toEqual([]);
    expect(searchNavigation(entries,' '.repeat(400))).toEqual(entries.filter(e=>e.featured));
  }
  expect(normalizeQuery('ＲÉSUMÉ')).toBe('resume');
  for(const id of portraitIds)expect(portraitFromHash('#portrait-'+id)).toBe(id);
  for(const hash of ['#portrait-evil','%23portrait-life','#portrait-life/x'])expect(portraitFromHash(hash)).toBe('work');
});

for(const locale of ['','/zh'])for(const theme of ['light','dark'])test(`Portrait and navigation fit ${locale||'en'} ${theme} from phone to desktop`,async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(t=>{localStorage.setItem('ronaldo-theme',t);},theme);
  for(const width of [360,390,768,1024,1440]){
    await page.setViewportSize({width,height:900});await page.goto(locale+'/about#portrait');
    for(const id of portraitIds){await page.locator('#portrait-'+id).click();await expect(page.locator('#portrait-panel-'+id)).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);}
    await page.locator('.navigator-trigger').click();await page.locator('#navigator-query').fill(locale?'概念':'concept');await expect(page.locator('.navigator-results li').first()).toBeVisible();
    const bounds=await page.getByRole('dialog').boundingBox();expect(bounds!.x).toBeGreaterThanOrEqual(0);expect(bounds!.x+bounds!.width).toBeLessThanOrEqual(width+1);
    await page.keyboard.press('Escape');await expect(page.getByRole('dialog')).not.toBeVisible();
  }
  expect(errors).toEqual([]);
});

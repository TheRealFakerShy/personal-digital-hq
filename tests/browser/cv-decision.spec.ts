import { test, expect } from './fixtures';
import { decisionOutcomes } from '../../lib/decision-room';
const race='/formula-1/the-cost-of-a-stop';

test('CV editions, zoom, page navigation, search and interface language work together',async({page})=>{
  await page.goto('/about');await page.locator('.cv-entry a[lang="en"]').click();
  await expect(page).toHaveURL('/cv/english');await expect(page.locator('.cv-sheet')).toHaveCount(4);
  await expect(page.locator('.cv-sheet img').first()).toHaveJSProperty('naturalWidth',1547);
  await page.getByRole('button',{name:'Zoom in',exact:true}).click();await expect(page.locator('.cv-zoom output')).toHaveText('125%');
  await page.locator('.cv-page-select select').selectOption('3');
  expect(await page.locator('.cv-stage').evaluate(el=>el.scrollTop)).toBeGreaterThan(1000);
  await page.getByRole('button',{name:'Text view',exact:true}).click();
  await expect(page.locator('.cv-text')).toContainText('CAREER INTERESTS');
  await page.locator('.cv-text').evaluate(e=>{e.scrollTop=e.scrollHeight;});await expect(page.locator('.cv-page-select select')).toHaveValue('4');
  await page.locator('.cv-search summary').click();await page.locator('.cv-search input').fill('Honeywell');
  await expect(page.locator('.cv-search [role="status"]')).toHaveText('Matching pages: 2');
  await expect(page.locator('.cv-text mark').first()).toHaveText('Honeywell');
  await page.locator('.cv-search input').fill('absent-needle');await expect(page.locator('.cv-search [role="status"]')).toHaveText('No matches found.');
  await page.locator('.cv-editions a[lang="zh-CN"]').click();await expect(page).toHaveURL('/cv/chinese');
  await page.locator('.language-menu summary').click();await page.locator('.language-link').click();
  await expect(page).toHaveURL('/zh/cv/chinese');
  await page.getByRole('button',{name:'文字阅读',exact:true}).click();await expect(page.locator('.cv-text')).toContainText('求职方向');
});

test('Fullscreen enters and exits, and unsupported browsers retain expanded reading',async({page})=>{
  await page.goto('/cv/english');
  await page.getByRole('button',{name:'Fullscreen / Expand'}).click();
  await expect.poll(()=>page.evaluate(()=>Boolean(document.fullscreenElement))).toBe(true);
  await page.keyboard.press('Escape');await expect.poll(()=>page.evaluate(()=>Boolean(document.fullscreenElement))).toBe(false);
  await page.evaluate(()=>{Object.defineProperty(HTMLElement.prototype,'requestFullscreen',{configurable:true,value:undefined});});
  await page.getByRole('button',{name:'Fullscreen / Expand'}).click();await expect(page.locator('.cv-reader')).toHaveAttribute('data-expanded','true');
  await page.getByRole('button',{name:'Collapse',exact:true}).click();await expect(page.locator('.cv-reader')).not.toHaveAttribute('data-expanded');
});

test('Decision choices stress test all cases and pass exact assumptions into the existing desk',async({page})=>{
  await page.goto(race);await page.getByRole('button',{name:'Box this lap'}).click();
  await expect(page.locator('.decision-verdict')).toContainText('5.7 s');
  await expect(page.locator('.decision-worlds [data-picked]')).toHaveCount(3);
  await page.locator('.decision-worlds a').nth(1).click();
  await expect(page.locator('#strategy-traffic')).toHaveValue('0.4');await expect(page.locator('#strategy-pace')).toHaveValue('1.1');
  await expect(page.locator('#strategy-desk')).toBeFocused();
  await page.getByRole('button',{name:'14 laps',exact:true}).click();await expect(page.locator('.decision-calls [aria-pressed="true"]')).toHaveCount(0);
  await page.getByRole('button',{name:'Stay out',exact:false}).click();await expect(page.locator('.decision-verdict')).toContainText('3.0 s');
});

test('Podcast makes no request until clicked; blocked embedding retains an external path',async({page})=>{
  let requests=0;await page.route('https://embed.podcasts.apple.com/**',r=>{requests++;return r.abort();});
  await page.goto(race);await expect(page.locator('.podcast-frame')).toHaveCount(0);expect(requests).toBe(0);
  await page.getByRole('button',{name:'Load the player'}).click();await expect(page.locator('.podcast-frame')).toHaveCount(1);
  await expect.poll(()=>requests).toBe(1);await expect(page.locator('.podcast-actions a')).toBeVisible();
  await page.getByRole('button',{name:'Close player'}).click();await expect(page.locator('.podcast-frame')).toHaveCount(0);
});

test('No JavaScript retains every CV page and all text, edition links and stress-case results',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();
  await page.goto('http://127.0.0.1:4173/zh/cv/chinese');await expect(page.locator('.cv-sheet')).toHaveCount(4);await expect(page.locator('.cv-text')).toContainText('求职方向');
  await page.locator('.cv-editions a[lang="en"]').click();await expect(page).toHaveURL(/\/zh\/cv\/english$/);
  await page.goto('http://127.0.0.1:4173'+race);await expect(page.locator('.decision-worlds article')).toHaveCount(3);await expect(page.locator('.podcast-actions a')).toBeVisible();
  await context.close();
});

test('Stress cases share the horizon and preserve the equal-pace baseline',()=>{
  for(const n of [14,22,30]) for(const row of decisionOutcomes(n)) {
    expect(row.series).toHaveLength(n+1);expect(row.stay).toBe(3);
    expect(row.stop).toBeCloseTo(23-n*(1.1-row.traffic)-row.trend*n*(n-1)/2,9);
  }
  expect(decisionOutcomes(14).every(r=>r.stop>r.stay)).toBe(true);
  expect(decisionOutcomes(22)[0].stop).toBeLessThan(0);
  expect(decisionOutcomes(22)[2].stop).toBeGreaterThan(3);
});

for(const prefix of ['', '/zh']) for(const theme of ['light','dark']) test(`CV and decision room fit ${prefix||'en'} ${theme} on mobile to desktop`,async({page})=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  for(const route of ['/about','/cv/chinese','/cv/english',race]) {
    await page.goto(prefix+route);await page.locator('.theme-menu summary').click();await page.locator(`[data-theme-option="${theme}"]`).click();await page.keyboard.press('Escape');
    for(const width of [360,390,768,1024,1440]) {await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);}
  }
  expect(errors).toEqual([]);
});

import {readFile} from 'node:fs/promises';
import {test,expect} from './fixtures';

const strategy='/formula-1/the-cost-of-a-stop';
const routes=['/work/kopi-and-co',strategy,'/gaming/windows-and-chance'];

test('Pinned A survives B edits, shares a common horizon, and exports both scenarios',async({page})=>{
  await page.goto(strategy);await page.getByRole('button',{name:'Pin current as A'}).click();
  await expect(page.locator('[data-result="comparison"]')).toHaveText('Same projected time');
  await page.getByRole('button',{name:'Traffic tax',exact:true}).click();
  await expect(page.locator('[data-result="comparison"]')).toHaveText('6.6 s slower');
  await expect(page.locator('.strategy-reference-line')).toHaveCount(1);
  await expect(page.locator('.strategy-reference dl')).toContainText('0.0 s');
  await page.locator('#strategy-laps').focus();await page.keyboard.press('Home');
  await expect(page.locator('[data-result="comparison"]')).toHaveText('1.5 s slower');
  const pending=page.waitForEvent('download');await page.getByRole('button',{name:'Export scenario CSV'}).click();
  const download=await pending;const csv=await readFile((await download.path())!,'utf8');
  expect(csv).toContain('shared_laps=5');expect(csv).toContain('reference_gap_s');
  await page.getByRole('button',{name:'Share this comparison'}).click();
  await expect(page.locator('#strategy-share-url')).toHaveValue(/#lab=v2.*b.traffic=0/);
  await page.reload();await expect(page.locator('[data-result="comparison"]')).toHaveText('1.5 s slower');
  await page.getByRole('button',{name:'Remove comparison'}).click();
  await expect(page.locator('.strategy-reference-line')).toHaveCount(0);
});

test('Chapter navigation preserves an edited and shared strategy instead of resetting the model',async({page})=>{
  await page.goto(strategy);await page.getByRole('button',{name:'Tyres converge',exact:true}).click();
  await page.locator('.reading-guide a[href="#strategy-sources"]').click();
  await expect(page.locator('#strategy-trend')).toHaveValue('-0.03');
  await page.locator('.reading-guide a[href="#strategy-desk"]').click();
  await page.getByRole('button',{name:'Pin current as A'}).click();
  await page.getByRole('button',{name:'Traffic tax',exact:true}).click();
  await page.getByRole('button',{name:'Share this comparison'}).click();
  await page.locator('.reading-guide a[href="#history-title"]').click();
  await expect(page.locator('#strategy-traffic')).toHaveValue('0.3');
  await expect(page.locator('.strategy-reference')).toBeVisible();
  await expect(page.locator('.strategy-reference dl')).toContainText('-0.03 s');
});

test('Native reading guide reaches sections below both sticky bars with keyboard and updates location',async({page})=>{
  for(const route of routes) {
    await page.goto(route);
    const link=page.locator('.reading-guide nav a').last();const target=await link.getAttribute('href');
    await link.focus();await page.keyboard.press('Enter');
    await expect(link).toHaveAttribute('aria-current','location');
    await expect.poll(()=>page.evaluate(id=>{
      const target=document.querySelector(id!)!.getBoundingClientRect();
      const rail=document.querySelector('.reading-guide')!.getBoundingClientRect();
      return target.top>=rail.bottom-2&&target.top<innerHeight;
    },target)).toBe(true);
    const value=Number((await page.locator('.reading-guide-label output').innerText()).replace('%',''));
    expect(value).toBeGreaterThan(30);
    await page.locator('.reading-guide-top').click();
    await expect.poll(()=>page.locator('.reading-guide-label output').innerText()).toBe('0%');
  }
});

test('Reading-guide handlers clean up on route changes and reduced motion keeps navigation intact',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/zh'+strategy);
  await page.locator('.reading-guide a[href="#strategy-desk"]').click();
  await expect(page.locator('.reading-guide a[aria-current="location"]')).toHaveText('03策略实验台');
  await page.locator('.related-reading a[href="/zh/gaming/windows-and-chance"]').click();
  await expect(page.locator('.reading-guide')).toHaveCount(1);
  const context=page.locator('.reading-guide nav a[href="#gaming-context-title"]');
  await expect(context).toHaveCount(1);
  await context.click();
  await expect(page.locator('.reading-guide a[aria-current="location"]')).toHaveAttribute('href','#gaming-context-title');
});

test('Chapter links work without JavaScript and do not report fictitious reading progress',async({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();
  await page.goto('http://127.0.0.1:4173'+strategy);
  await expect(page.locator('.reading-guide-label output')).toHaveText('INDEX');
  await page.locator('.reading-guide a[href="#strategy-sources"]').click();
  await expect(page.locator('#strategy-sources')).toBeInViewport();
  await expect(page.locator('.reading-guide a[aria-current]')).toHaveCount(0);
  await context.close();
});

for(const locale of ['','/zh']) for(const theme of ['light','dark']) test(`Reading and comparison fit ${locale||'en'} ${theme} at mobile, tablet and desktop sizes`,async({page})=>{
  for(const route of routes) {
    await page.goto(locale+route);
    await page.locator('.theme-menu summary').click();await page.locator(`[data-theme-option="${theme}"]`).click();await page.keyboard.press('Escape');
    if(route===strategy) await page.getByRole('button',{name:locale?'将当前方案固定为 A':'Pin current as A'}).click();
    for(const width of [360,390,768,1024,1440]) {
      await page.setViewportSize({width,height:900});
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
      expect(await page.locator('.reading-guide').evaluate(rail=>{
        const nav=rail.querySelector('nav')!.getBoundingClientRect();
        const top=rail.querySelector('.reading-guide-top')!.getBoundingClientRect();
        return nav.right<=top.left&&top.right<=rail.getBoundingClientRect().right;
      })).toBe(true);
      await page.locator('.reading-guide nav a').last().click();
      await expect(page.locator('.reading-guide')).toBeInViewport();
    }
  }
});

test('A chapter followed before hydration becomes active when the reading guide starts',async({page})=>{
  let released=false;const held:import('@playwright/test').Route[]=[];
  await page.route('**/_next/static/**/*.js',route=>{if(released)return route.fallback();held.push(route);});
  const release=async()=>{released=true;await Promise.allSettled(held.splice(0).map(route=>route.fallback()));};
  try {
    await page.goto('/work/kopi-and-co',{waitUntil:'domcontentloaded'});
    const link=page.locator('.reading-guide nav a').last();const target=await link.getAttribute('href');
    // Follow the actual last chapter, even when the reading guide gains a new section.
    // A real click can wait for page load. Release held scripts as soon as the native hash changes.
    await Promise.all([link.click(),(async()=>{await expect.poll(()=>new URL(page.url()).hash).toBe(target);await release();})()]);
    await expect(page.locator('.reading-guide')).toHaveAttribute('data-enhanced','true');
    await expect(link).toHaveAttribute('aria-current','location');
  } finally { await release(); }
});

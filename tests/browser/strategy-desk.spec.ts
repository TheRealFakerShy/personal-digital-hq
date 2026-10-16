import { readFile } from 'node:fs/promises';
import { test, expect } from './fixtures';

const route='/formula-1/the-cost-of-a-stop';

test('Strategy presets, keyboard parameters, and lap inspection update coherent results', async ({page})=>{
  await page.goto(route);
  await expect(page.locator('[data-result="catch"]')).toHaveText('Lap 21');
  await expect(page.locator('[data-result="gap"]')).toHaveText('2.6 s ahead');
  await page.getByRole('button',{name:'Traffic tax',exact:true}).click();
  await expect(page.locator('[data-result="catch"]')).toHaveText('Beyond the horizon');
  await page.locator('#strategy-traffic').focus();await page.keyboard.press('Home');
  await expect(page.locator('[data-result="catch"]')).toHaveText('Lap 21');
  await page.locator('#strategy-inspect').focus();await page.keyboard.press('End');
  await expect(page.locator('.strategy-chart svg')).toHaveAttribute('aria-label',/Lap 22: 2.6 s ahead/);
  await page.getByText('Open the model & lap table',{exact:true}).click();
  await expect(page.locator('.strategy-method tbody tr')).toHaveCount(23);
  await expect(page.locator('.strategy-method tbody tr').last()).toContainText('-2.64');
});

test('Scenario CSV contains the current assumptions and shared URLs restore them on reload', async ({page})=>{
  await page.goto(route);await page.getByRole('button',{name:'Tyres converge',exact:true}).click();
  const event=page.waitForEvent('download');await page.getByRole('button',{name:'Export scenario CSV'}).click();
  const file=await event;expect(file.suggestedFilename()).toBe('ronaldo-strategy-scenario.csv');
  expect(await readFile((await file.path())!,'utf8')).toContain('advantage_change_s_per_lap=-0.03');
  await page.getByRole('button',{name:'Share this scenario'}).click();
  await expect(page.locator('#strategy-share-url')).toHaveValue(/#lab=v1.*trend=-0.03/);
  await page.reload();await expect(page.locator('#strategy-trend')).toHaveValue('-0.03');
  await page.goto(`${route}#lab=v1&laps=999`);
  await expect(page.locator('#strategy-laps')).toHaveValue('22');
  await expect(page.locator('#strategy-trend')).toHaveValue('0.04');
});

test('Replay advances deliberately, pauses, and reduced motion keeps manual inspection', async ({page})=>{
  await page.goto(route);await page.getByRole('button',{name:'Replay',exact:true}).click();
  await expect.poll(async()=>Number(await page.locator('#strategy-inspect').inputValue())).toBeGreaterThan(0);
  await page.getByRole('button',{name:'Pause',exact:true}).click();
  const value=await page.locator('#strategy-inspect').inputValue();
  await page.waitForTimeout(600);await expect(page.locator('#strategy-inspect')).toHaveValue(value);
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.getByRole('button',{name:'Replay',exact:true})).toBeDisabled();
  await expect(page.locator('#strategy-inspect')).toBeEnabled();
  await expect(page.locator('.strategy-motion-note')).toBeVisible();
});

test('Language switch stays on the strategy article and related reading stays localized', async ({page})=>{
  await page.goto(route);await page.locator('.language-menu summary').click();
  await page.locator('.language-link').click();
  await expect(page).toHaveURL('/zh'+route);
  await expect(page.locator('h1')).toHaveText('一次进站的代价。');
  await expect(page.locator('[data-result="catch"]')).toHaveText('第 21 圈');
  await expect(page.locator('.related-reading a').first()).toHaveAttribute('href','/zh/work/kopi-and-co');
});

test('The article and fixed model remain readable without JavaScript', async ({browser})=>{
  const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();
  await page.goto('http://localhost:4173'+route);
  await expect(page.locator('h1')).toBeVisible();
  await expect(page.locator('.strategy-fallback')).toBeVisible();
  await expect(page.locator('[data-result="catch"]')).toHaveText('Lap 21');
  await expect(page.locator('#strategy-pace')).toBeDisabled();
  await page.locator('.strategy-method summary').click();
  await expect(page.locator('.strategy-method tbody tr')).toHaveCount(23);
  await context.close();
});

test('Brand downloads are not advertised; the public project archive remains reachable', async ({page})=>{
  await page.goto('/about');
  await expect(page.locator('a[download][href*="brand"]')).toHaveCount(0);
  expect((await page.request.get('/downloads/ronaldo-li-brand-kit.zip')).status()).toBe(404);
  await expect(page.locator('a[download][href="/downloads/kopi-and-co-public-evidence.zip"]')).toBeVisible();
});

for (const locale of ['','/zh']) for (const theme of ['light','dark']) test(`Strategy layout fits ${locale||'en'} ${theme} from 360 to 1440 px`,async({page})=>{
  await page.goto(locale+route);
  await page.locator('.theme-menu summary').click();await page.locator(`[data-theme-option="${theme}"]`).click();await page.keyboard.press('Escape');
  for (const width of [360,390,768,1024,1440]) {
    await page.setViewportSize({width,height:900});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
    await expect(page.locator('.strategy-chart svg')).toBeVisible();
    await expect(page.locator('.strategy-sources a')).toHaveCount(2);
  }
});

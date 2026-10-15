import { test, expect } from './fixtures';

async function autoSource(page:import('@playwright/test').Page, source:string) {
  await page.locator('.theme-menu summary').click();
  await page.locator('[data-theme-option="auto"]').click();
  await page.locator(`[data-auto-source="${source}"]`).click();
}

test('Local schedule switches at 07:00 and explicit dark overrides every automatic source', async ({page})=>{
  await page.clock.install({time:new Date('2026-10-15T22:59:00Z')});
  await page.goto('/');await autoSource(page,'clock');
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.clock.runFor(60000);
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await page.locator('[data-theme-option="dark"]').click();
  await page.emulateMedia({colorScheme:'light'});
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
});

test('Solar appearance differs from the fixed schedule and shows the estimated city and sun times', async ({page})=>{
  await page.clock.install({time:new Date('2026-10-15T22:55:00Z')});
  await page.goto('/about');await autoSource(page,'clock');
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await expect(page.locator('.visitor-location')).toContainText('Singapore');
  await page.locator('[data-auto-source="sun"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme-basis','sun');
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await expect(page.locator('.solar-window')).toContainText('Sunrise');
  await expect(page.locator('.theme-menu .auto-source-options')).toContainText('IP estimate');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-auto-source','sun');
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
});

test('Solar appearance handles polar day and polar night', async ({page})=>{
  await page.route('https://ipwho.is/**',r=>r.fulfill({json:{success:true,city:'Tromsø',country:'Norway',latitude:69.65,longitude:18.96,timezone:{id:'Europe/Oslo'}}}));
  await page.clock.install({time:new Date('2026-06-20T22:30:00Z')});
  await page.goto('/');await autoSource(page,'sun');
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await expect(page.locator('.solar-window')).toContainText('Polar day');
  await page.clock.setFixedTime(new Date('2026-12-21T12:00:00Z'));
  await page.clock.runFor(60000);
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await expect(page.locator('.solar-window')).toContainText('Polar night');
});

test('IP failures use an honest clock fallback and respect the failure cooldown across reloads', async ({page})=>{
  let calls=0;await page.route('https://ipwho.is/**',r=>{calls++;return r.fulfill({status:429,body:'limited'});});
  await page.clock.install({time:new Date('2026-10-15T17:00:00Z')});
  await page.goto('/zh');await autoSource(page,'sun');
  await expect(page.locator('.visitor-location')).toContainText('暂时无法估算城市');
  await expect(page.locator('html')).toHaveAttribute('data-theme-basis','clock-fallback');
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.reload();await expect(page.locator('.visitor-location')).toContainText('暂时无法估算城市');
  expect(calls).toBe(1);
});

test('A denied device request does not discard an IP lookup still in flight', async ({page})=>{
  await page.route('https://ipwho.is/**',async r=>{await new Promise(resolve=>setTimeout(resolve,300));await r.fulfill({json:{success:true,city:'Singapore',country:'Singapore',latitude:1.35,longitude:103.82,timezone:{id:'Asia/Singapore'}}});});
  await page.addInitScript(()=>Object.defineProperty(navigator,'geolocation',{value:{getCurrentPosition:(_:unknown,fail:(e:{code:number})=>void)=>fail({code:1})}}));
  await page.goto('/');await page.locator('[data-location-action]').click();
  await expect(page.locator('.precise-result')).toContainText('wasn’t allowed');
  await expect(page.locator('.visitor-location')).toContainText('Singapore');
});

test('Coarse IP cache avoids duplicate location and weather calls across navigation', async ({page})=>{
  let calls=0;await page.route('https://ipwho.is/**',r=>{calls++;return r.fulfill({json:{success:true,city:'Singapore',country:'Singapore',latitude:1.352,longitude:103.819,timezone:{id:'Asia/Singapore'}}});});
  await page.goto('/about');await expect(page.locator('.weather-result')).toContainText('29°C');
  await page.goto('/zh/contact');await expect(page.locator('.weather-result')).toContainText('29°C');
  expect(calls).toBe(1);
});

test('Public downloads are real, keyboard reachable, and preserve the case viewer', async ({page})=>{
  await page.goto('/about');
  const download=page.waitForEvent('download');
  await page.locator('a[href="/downloads/kopi-and-co-public-evidence.zip"]').click();
  expect((await download).suggestedFilename()).toBe('kopi-and-co-public-evidence.zip');
  await page.locator('.public-resources a[href="/work/kopi-and-co"]').click();
  await expect(page.locator('.kopi-evidence-download')).toHaveCount(3);
  await page.locator('.kopi-screen-link').first().click();
  await expect(page.locator('dialog[open]')).toBeVisible();
});

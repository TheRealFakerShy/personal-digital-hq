import { expect, test } from "@playwright/test";

async function selectTheme(page: import('@playwright/test').Page, value: string) {
  if (!await page.locator('.theme-menu').evaluate((e: HTMLDetailsElement) => e.open)) await page.locator('.theme-menu summary').click();
  await page.locator(`[data-theme-option="${value}"]`).click();
}

test('Theme follows device changes, persists explicit choice across languages, and can return to auto', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/about');
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await selectTheme(page,'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.locator('.language-menu summary').click();
  await page.locator('.language-link').click();
  await expect(page).toHaveURL(/\/zh\/about$/);
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await selectTheme(page,'auto');
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
  await page.emulateMedia({ colorScheme:'dark' });
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await expect(page.locator('[data-theme-option="auto"]')).toHaveAttribute('aria-pressed','true');
});

test('Header menus work with keyboard, Escape, and outside dismissal', async ({ page }) => {
  await page.goto('/gaming/windows-and-chance');
  const summary = page.locator('.language-menu summary');
  await summary.focus(); await page.keyboard.press('Enter');
  await expect(page.locator('.language-link')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.locator('.language-link')).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(summary).toBeFocused();
  await expect(page.locator('.language-link')).not.toBeVisible();
  await page.locator('.theme-menu summary').click();
  await page.locator('h1').click();
  await expect(page.locator('.theme-menu')).not.toHaveAttribute('open');
});

test('Reference clock handles fractional offsets and real DST transitions without location requests', async ({ browser }) => {
  for (const [timezoneId,instant,expected] of [
    ['Asia/Kathmandu','2026-10-15T16:00:00Z','2 h 15 min behind'],
    ['America/New_York','2026-07-15T16:00:00Z','12 h behind'],
    ['America/New_York','2026-12-15T16:00:00Z','13 h behind'],
    ['Asia/Singapore','2026-10-15T16:00:00Z','in sync'],
  ]) {
    const context = await browser.newContext({timezoneId});
    const page = await context.newPage();
    await page.clock.install({ time:new Date(instant) });
    let requests=0;page.on('request',r=>{if(r.url().includes('open-meteo.com/v1'))requests++;});
    await page.goto('/about');
    await expect(page.locator('.clock-difference')).toContainText(expected);
    await expect(page.locator('.clock-digits').last()).toHaveText('00:00');
    expect(requests).toBe(0);
    await context.close();
  }
});

test('Weather is opt-in, rounds coordinates, labels model output, and makes only one request', async ({ context, page }) => {
  await context.grantPermissions(['geolocation']);
  await context.setGeolocation({latitude:1.352178,longitude:103.819234});
  const requests:string[]=[];
  await page.route('https://api.open-meteo.com/**',async route=>{requests.push(route.request().url());await route.fulfill({json:{current:{temperature_2m:29.2,weather_code:3,time:'2026-10-15T23:45'}}});});
  await page.goto('/');
  expect(requests).toHaveLength(0);
  const button=page.locator('.weather-action button');
  await button.click();
  await expect(page.locator('.weather-result')).toContainText('29°C');
  await expect(page.locator('.weather-result')).toContainText('Modelled conditions');
  await expect(button).toBeDisabled();
  expect(requests).toHaveLength(1);
  expect(requests[0]).toContain('latitude=1.35&longitude=103.82');
});

test('Weather denial and provider failures remain recoverable', async ({ page }) => {
  await page.addInitScript(()=>{Object.defineProperty(navigator,'geolocation',{configurable:true,value:{getCurrentPosition:(_:unknown,fail:(e:{code:number})=>void)=>fail({code:1})}});});
  await page.goto('/zh');
  await page.locator('.weather-action button').click();
  await expect(page.locator('.weather-result')).toContainText('未获得定位权限');
  await expect(page.locator('.weather-action button')).toBeEnabled();
  await page.evaluate(()=>Object.defineProperty(navigator,'geolocation',{configurable:true,value:{getCurrentPosition:(ok:(p:unknown)=>void)=>ok({coords:{latitude:1.35,longitude:103.82}})}}));
  await page.route('https://api.open-meteo.com/**',route=>route.fulfill({status:503,body:'unavailable'}));
  await page.locator('.weather-action button').click();
  await expect(page.locator('.weather-result')).toContainText('暂时无法获取天气');
  await expect(page.locator('.weather-action button')).toBeEnabled();
});

test('Every public surface fits the light palette, full header, and observatory in both languages', async ({ page }) => {
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.emulateMedia({colorScheme:'light'});
  for(const width of [1440,1024,768,390,375]) {
    await page.setViewportSize({width,height:900});
    for(const prefix of ['', '/zh']) for(const route of ['', '/work','/formula-1','/gaming','/life','/about','/now','/contact','/work/kopi-and-co','/gaming/windows-and-chance']) {
      await page.goto(`${prefix}${route}`||'/');
      await expect(page.locator('html')).toHaveAttribute('data-theme','light');
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth)).toBe(true);
      await expect(page.locator('.brand')).toBeVisible();
      await expect(page.locator('.header-utilities a').first()).toBeVisible();
      await expect(page.locator('.visitor-observatory')).toBeVisible();
    }
  }
  expect(errors).toEqual([]);
});

test('No-JavaScript retains the language menu, brand, automatic palette, and labeled clock fallback', async ({ browser }) => {
  const context=await browser.newContext({javaScriptEnabled:false,colorScheme:'light'});
  const page=await context.newPage();await page.goto('/zh/work/kopi-and-co');
  await page.locator('.language-menu summary').click();
  await expect(page.locator('.language-link')).toBeVisible();
  await expect(page.locator('.brand-mark').first()).toBeVisible();
  await expect(page.locator('.clock-difference')).toContainText('开启 JavaScript');
  await expect(page.locator('.weather-action button')).toBeDisabled();
  expect(await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim())).toBe('#f3f1e9');
  await context.close();
});

test('Storage restrictions do not break theme selection', async ({ page }) => {
  await page.addInitScript(()=>{Storage.prototype.getItem=()=>{throw new Error('blocked');};Storage.prototype.setItem=()=>{throw new Error('blocked');};});
  await page.goto('/');await selectTheme(page,'light');
  await expect(page.locator('html')).toHaveAttribute('data-theme','light');
});

test('Theme changes synchronize to another tab, including a cleared preference', async ({ context, page }) => {
  await page.emulateMedia({colorScheme:'light'});await page.goto('/about');
  const other=await context.newPage();await other.emulateMedia({colorScheme:'light'});await other.goto('/contact');
  await expect(other.locator('[data-theme-option="auto"]')).toBeEnabled();
  await selectTheme(page,'dark');
  await expect(other.locator('html')).toHaveAttribute('data-theme','dark');
  await page.evaluate(()=>localStorage.clear());
  await expect(other.locator('html')).toHaveAttribute('data-theme-preference','auto');
  await expect(other.locator('html')).toHaveAttribute('data-theme','light');
  await other.close();
});

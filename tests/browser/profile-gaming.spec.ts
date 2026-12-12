import { expect, test } from "./fixtures";

const linkedin = 'https://www.linkedin.com/in/jinglin-ronaldo-li/';

test('LinkedIn and GitHub are discoverable from both languages of Home, About and Contact', async ({ page }) => {
  for (const prefix of ['', '/zh']) for (const route of ['', '/about', '/contact']) {
    await page.goto(`${prefix}${route}` || '/');
    const profiles = page.locator('.public-profiles');
    await expect(profiles.locator(`a[href="${linkedin}"]`)).toBeVisible();
    await expect(profiles.locator('a[href="https://github.com/TheRealFakerShy"]')).toBeVisible();
    await expect(page.locator('iframe')).toHaveCount(0);
  }
});

test('Gaming navigation and probability experiment update from actual keyboard input', async ({ page }) => {
  await page.goto('/gaming');
  await page.locator('.pillar-thread__link[href="/gaming/windows-and-chance"]').click();
  await expect(page).toHaveURL(/\/gaming\/windows-and-chance$/);
  await expect(page.locator('.language-link')).toHaveAttribute('href','/zh/gaming/windows-and-chance');
  await expect(page.locator('.probability-results output').first()).toHaveText('73.8%');
  const count = page.locator('#window-count');
  await count.focus();
  await page.keyboard.press('Home');
  await expect(page.locator('.probability-results output').first()).toHaveText('20.0%');
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.probability-results output').first()).toHaveText('36.0%');
  await expect(page.locator('.probability-results output').last()).toHaveText('64.0%');
  await page.locator('.probability-lab button').click();
  await expect(count).toHaveValue('6');
  await expect(page.locator('.probability-results output').first()).toHaveText('73.8%');
  await page.locator('#window-chance').focus();
  await page.keyboard.press('Home');
  await expect(page.locator('.probability-results output').first()).toHaveText('5.9%');
  await expect(page.locator('.probability-percentiles dd').first()).toHaveText('69 windows');
  await page.locator('.language-menu summary').click();
    await page.locator('.language-link').click();
  await expect(page).toHaveURL(/\/zh\/gaming\/windows-and-chance$/);
  await expect(page.locator('.probability-lab')).toContainText('假想的每窗成功率');
});

test('New surfaces fit mobile and desktop and About motion responds to reduced-motion preference', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const width of [1440,1024,768,390,375]) {
    await page.setViewportSize({width,height:900});
    for (const route of ['/about','/zh/about','/contact','/zh/contact','/gaming/windows-and-chance','/zh/gaming/windows-and-chance']) {
      await page.goto(route);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    }
  }
  await page.goto('/about');
  await expect(page.locator('.profile')).toHaveAttribute('data-profile-motion','enhanced');
  await page.emulateMedia({reducedMotion:'reduce'});
  await expect(page.locator('.profile')).not.toHaveAttribute('data-profile-motion','enhanced');
  await page.goto('/gaming/windows-and-chance');
  expect(await page.locator('[data-profile-motion]').count()).toBe(0);
  expect(errors).toEqual([]);
});

test('Article and public profiles remain useful without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({javaScriptEnabled:false});
  const page = await context.newPage();
  await page.goto('/zh/about');
  await expect(page.locator(`main a[href="${linkedin}"]`)).toBeVisible();
  await page.goto('/zh/gaming/windows-and-chance');
  await expect(page.locator('.fishing-story')).toContainText('碧空之心');
  await expect(page.locator('.probability-lab')).toContainText('固定示例');
  await expect(page.locator('#window-count')).toBeDisabled();
  await expect(page.locator('.probability-results output').first()).toHaveText('73.8%');
  await context.close();
});

import { expect, test } from "@playwright/test";

for (const prefix of ["", "/zh"]) {
  test(`Kopi detail navigation, business brief, and image viewer ${prefix || "/en"}`, async ({ page }) => {
    await page.goto(prefix || "/");
    await page.locator('.thread-list a').first().click();
    await expect(page).toHaveURL(new RegExp(`${prefix}/work/kopi-and-co$`));
    await expect(page.locator('.kopi-brief ol > li')).toHaveCount(3);
    const alternate = prefix ? "/work/kopi-and-co" : "/zh/work/kopi-and-co";
    await expect(page.locator('.language-link')).toHaveAttribute('href', alternate);
    await page.locator('.language-menu summary').click();
    await page.locator('.language-link').click();
    await expect(page).toHaveURL(new RegExp(`${alternate}$`));
    const image = page.locator('.kopi-screen-link').first();
    await image.click();
    await expect(page.locator('dialog[open]')).toHaveCount(1);
    await expect(page.locator('dialog[open] button')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(page.locator('dialog[open]')).toHaveCount(0);
    await expect(image).toBeFocused();
  });
}

test('Kopi case fits desktop, tablet and mobile in both languages', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const width of [1440, 1024, 768, 390, 375]) {
    await page.setViewportSize({width, height: 900});
    for (const prefix of ["", "/zh"]) {
      await page.goto(`${prefix}/work/kopi-and-co`);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
      await expect(page.locator('h1')).toHaveCount(1);
      for (const image of await page.locator('.kopi-screen-link img').all()) {
        await image.scrollIntoViewIfNeeded();
        await expect.poll(() => image.evaluate(img => (img as HTMLImageElement).complete && (img as HTMLImageElement).naturalWidth > 0)).toBe(true);
      }
    }
  }
  expect(errors).toEqual([]);
});

test('Kopi case retains evidence without JavaScript and respects reduced motion', async ({ browser, page }) => {
  const context = await browser.newContext({javaScriptEnabled:false});
  const noJs = await context.newPage();
  await noJs.goto('/zh/work/kopi-and-co');
  await expect(noJs.locator('.kopi-contribution')).toBeVisible();
  await expect(noJs.locator('.kopi-lineage article')).toHaveCount(3);
  await noJs.locator('.kopi-screen-link').first().click();
  await expect(noJs).toHaveURL(/screen-1\.webp$/);
  await context.close();
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.goto('/work/kopi-and-co');
  const duration = await page.locator('.kopi-forty').evaluate(el => getComputedStyle(el,'::after').animationDuration);
  expect(parseFloat(duration)).toBeLessThanOrEqual(0.01);
});

import { expect, test } from "@playwright/test";

test.use({ locale: "zh-CN", reducedMotion: "reduce" });

test("loaded source icons and long bilingual names fit narrow equipment cards", async ({ page }) => {
  test.setTimeout(90000);
  await page.route("https://v2.xivapi.com/**", (route) => route.fulfill({
    contentType: "image/svg+xml",
    body: '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28"><rect width="28" height="28" fill="#698e9b"/></svg>',
  }));
  await page.goto("/prism/index.html");
  await expect(page.locator("#solve")).toBeEnabled();
  await expect(page.locator("body")).toHaveAttribute("data-typeface", "prism-sans");
  await page.selectOption("#job", "BLM");
  for (const [id, value] of [["sync", "90"], ["ilvl", "635"], ["target-gcd", "2.50"]]) {
    await page.locator("#" + id).fill(value);
    await page.locator("#" + id).dispatchEvent("change");
  }
  await page.locator("#solve").click();
  await expect(page.locator(".equipment-name").first()).toBeVisible({ timeout: 45000 });
  await expect(page.locator(".candidate-benchmark").first()).toBeVisible();
  await page.locator("#gear .source-icon").first().scrollIntoViewIfNeeded();
  await expect.poll(() => page.locator("#gear .source-icon").first().evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  for (const lang of ["zh", "en"]) {
    await page.locator("#quick-settings").click();
    await page.selectOption("#language", lang);
    await page.selectOption("#text-size", "20");
    await page.locator('[data-tab="work"]').first().click();
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect(await page.locator("#gear .source-detail,#gear .source-heading,#gear .gear-info,#combat-shared-label").evaluateAll((els) => els.every((el) => el.scrollWidth <= el.clientWidth + 1))).toBe(true);
      expect(await page.locator(".equipment-name").first().evaluate((el) => parseFloat(getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(21);
    }
  }
});

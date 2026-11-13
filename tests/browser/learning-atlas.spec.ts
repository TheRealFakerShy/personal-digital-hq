import { expect, test } from "./fixtures";

const path = "/explore/learning-atlas";
const readings = '#learning-atlas-topics ~ section ol li';

test("theme and city filters combine, survive reload and work with Back", async ({ page }) => {
  await page.goto(path);
  await expect(page.locator(readings)).toHaveCount(15);
  const themes = page.getByRole("navigation", { name: "Reading themes" });
  const cities = page.getByRole("navigation", { name: "Study cities" });
  await themes.getByRole("link", { name: "Evidence", exact: true }).click();
  await expect(page).toHaveURL(/\?lens=evidence$/);
  await expect(page.locator(readings)).toHaveCount(3);
  await cities.getByRole("link", { name: "Ithaca", exact: true }).click();
  await expect(page).toHaveURL(/\?lens=evidence&city=ithaca$/);
  await expect(page.locator(readings)).toHaveCount(1);
  await expect(page.locator(readings).getByRole("link")).toHaveAttribute("href", "/work/urban-systems");
  await page.reload();
  await expect(page.locator(readings)).toHaveCount(1);
  await page.goBack();
  await expect(page.locator(readings)).toHaveCount(3);
  await themes.getByRole("link", { name: "All themes" }).click();
  await expect(page.locator(readings)).toHaveCount(15);
});

test("Chinese readers can open a focused atlas on a small screen with enlarged text", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto("/zh" + path + "?lens=places&city=singapore");
  await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
  await expect(page.locator(readings)).toHaveCount(1);
  await expect(page.locator(readings).getByRole("link")).toHaveAttribute("href", "/zh/life/notes/singapore-on-foot");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
});

test("all fifteen readings are available with scripts disabled", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL: "http://127.0.0.1:4173" });
  try {
    const page = await context.newPage();
    await page.goto(path);
    await expect(page.locator(readings)).toHaveCount(15);
    for (const link of await page.locator(readings).getByRole("link").all()) {
      expect(await link.getAttribute("href")).toMatch(/^\/(work|life|about)/);
    }
  } finally {
    await context.close();
  }
});

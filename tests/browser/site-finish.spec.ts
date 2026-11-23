import { expect, test } from "./fixtures";

test("the bilingual studio shelf filters and scrolls without moving the page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/zh");
  const shelf = page.getByRole("region", { name: "动手玩一会儿" });
  const rail = shelf.locator(".studio-rail");
  await expect(rail.getByRole("link")).toHaveCount(8);
  await shelf.getByRole("button", { name: "赛道" }).click();
  await expect(rail.getByRole("link")).toHaveCount(2);
  await expect(shelf.getByRole("button", { name: "赛道" })).toHaveAttribute("aria-pressed", "true");
  const next = shelf.getByRole("button", { name: "向后浏览工作室" });
  await next.scrollIntoViewIfNeeded();
  const before = await page.evaluate(() => window.scrollY);
  await next.click();
  await expect.poll(() => rail.evaluate(element => element.scrollLeft)).toBeGreaterThan(0);
  expect(Math.abs(await page.evaluate(() => window.scrollY) - before)).toBeLessThan(3);
  await shelf.getByRole("button", { name: "创作" }).click();
  await expect(rail.getByRole("link")).toHaveCount(3);
  await rail.getByRole("link", { name: /等高线印刷室/ }).click();
  await expect(page.getByRole("heading", { name: "等高线印刷室" })).toBeVisible();
});

test("a shared print opens in its own tool and the reading line follows page scroll", async ({ page }) => {
  await page.goto("/");
  const line = page.locator(".site-reading-line");
  await expect.poll(() => page.evaluate(() => document.documentElement.style.getPropertyValue("--site-header-height"))).toMatch(/px$/);
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }));
  await expect.poll(() => line.evaluate(el => new DOMMatrixReadOnly(getComputedStyle(el).transform).a)).toBeGreaterThan(.9);
  await page.getByRole("link", { name: "Back to top", exact: true }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(5);
  const cover = page.getByRole("region", { name: "The studio shelf" }).getByRole("link", { name: /Contour Press/ });
  await cover.click();
  await expect(page.getByRole("heading", { name: "Contour Press" })).toBeVisible();
  await expect(page).toHaveURL(/\/life\/contour-press$/);
  await page.goBack();
  await expect(cover).toBeVisible();
});

test("narrow navigation, appearance and search stay inside the viewport at enlarged text", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/work");
  await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
  expect((await page.locator(".site-header").boundingBox())!.height).toBeLessThan(190);
  async function fits(box: ReturnType<typeof page.locator>) {
    await expect(box).toBeVisible();
    const frame = await box.boundingBox();
    expect(frame).not.toBeNull();
    expect(frame!.x).toBeGreaterThanOrEqual(-1);
    expect(frame!.x + frame!.width).toBeLessThanOrEqual(321);
    expect(frame!.y + frame!.height).toBeLessThanOrEqual(642);
  }
  const work = page.locator('summary[aria-label="Explore Work"]');
  await work.focus();
  await work.press("ArrowDown");
  await fits(page.locator('[data-mega="work"] .mega-panel'));
  await page.keyboard.press("Escape");
  await expect(work).toBeFocused();
  await page.locator("summary[aria-label=Appearance]").click();
  await fits(page.locator(".theme-menu .header-popover"));
  await page.getByRole("button", { name: "Light mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Quick navigation", exact: true }).click();
  await fits(page.locator("#quick-navigator"));
  await page.locator("#navigator-query").fill("microgrid");
  await expect(page.locator("#quick-navigator").getByRole("link", { name: /Microgrid Dispatch/ })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("link", { name: "Quick navigation", exact: true })).toBeFocused();
  await expect(page.locator(".site-reading-line")).toBeHidden();
});

test("without scripts the shelf keeps all eight navigation links and hides filtering controls", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("/");
    const shelf = page.getByRole("region", { name: "The studio shelf" });
    await expect(shelf.getByRole("link")).toHaveCount(8);
    await expect(shelf.getByRole("button", { name: "All" })).toHaveCount(0);
    await page.goto("/life/edition-atelier");
    await expect(page.locator(".reading-guide-top")).toHaveAttribute("href", "#main-content");
    await expect(page.locator("#main-content")).toHaveCount(1);
    await page.goto("/formula-1/championship#season-board");
    await expect(page.locator("#season-board")).toHaveCount(1);
  } finally {
    await context.close();
  }
});

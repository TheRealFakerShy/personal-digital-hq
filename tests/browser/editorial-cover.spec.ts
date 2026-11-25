import { expect, test } from "./fixtures";

test("the cover gallery switches between four real destinations by keyboard", async ({ page }) => {
  await page.goto("/");
  const tabs = page.getByRole("tablist", { name: "Featured stories" });
  const life = tabs.getByRole("tab", { name: "Life" });
  await life.focus();
  await expect(life).toHaveAttribute("aria-selected", "true");
  await expect.poll(() => page.locator("#cover-panel img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await life.press("ArrowRight");
  const work = tabs.getByRole("tab", { name: "Work" });
  await expect(work).toBeFocused();
  await expect(page.getByRole("tabpanel").getByRole("link")).toHaveAttribute("href", "/work/urban-systems");
  await work.press("End");
  const gaming = tabs.getByRole("tab", { name: "Gaming" });
  await expect(gaming).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tabpanel").getByRole("link")).toHaveAttribute("href", "/gaming/art-notebook");
  await gaming.press("ArrowLeft");
  await expect(page.getByRole("tabpanel").getByRole("link")).toHaveAttribute("href", "/formula-1/race-weekend");
});

test("press, spring and parallax remain optional while the Chinese covers fit at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 745 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  for (const route of ["/zh", "/zh/work", "/zh/formula-1", "/zh/gaming", "/zh/life"]) {
    await page.goto(route);
    await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
    await expect(page.locator(".cover-photo").first()).toHaveCSS("animation-name", "none");
    if (route !== "/zh") await expect(page.getByRole("navigation", { name: "频道精选" }).getByRole("link")).toHaveCount(3);
  }
});

test("the static cover links and artwork remain available without scripts", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("/zh");
    await expect(page.locator("h1")).toHaveText("李京霖");
    await expect(page.getByRole("tablist", { name: "切换首页封面" })).toHaveCount(0);
    await expect(page.locator("#cover-panel").getByRole("link")).toHaveAttribute("href", "/zh/life/singapore");
    expect(await page.locator("#cover-panel img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  } finally {
    await context.close();
  }
});

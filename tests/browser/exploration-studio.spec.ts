import { expect, test } from "./fixtures";
import { explorationHref, explorationSelection } from "../../lib/exploration-studio";

test("studio links preserve tool settings and recognise existing direct links", () => {
  expect(explorationSelection("?lens=handoff", "")).toBe("cross-lens");
  expect(explorationSelection("?trail=handoff&minutes=25", "#time-route")).toBe("time-route");
  expect(explorationSelection("", "#threshold-map")).toBe("threshold-map");
  expect(explorationSelection("?studio=all", "#cross-lens")).toBe("all");
  expect(explorationSelection("?studio=unknown", "#unknown")).toBe("time-route");
  const url = new URL(explorationHref("cross-lens", "?trail=evidence&minutes=25&lens=handoff"), "https://www.ronaldoli.com");
  expect(url.searchParams.get("trail")).toBe("evidence");
  expect(url.searchParams.get("minutes")).toBe("25");
  expect(url.searchParams.get("lens")).toBe("handoff");
  expect(url.hash).toBe("#cross-lens");
});

test("switching tools preserves inputs, supports browser back and expands for print", async ({ page }) => {
  await page.goto("/zh/explore?lens=handoff#cross-lens");
  const studio = page.locator("#exploration-studio");
  const picker = studio.locator("nav").first();
  await expect(page.locator("#cross-lens textarea")).toBeVisible();
  await page.locator("#cross-lens textarea").fill("Keep the boundary example.");
  await picker.locator('a[href*="studio=decision-replay"]').click();
  await page.locator("#decision-replay fieldset button").first().click();
  await expect(page.locator("#decision-replay").getByText("现在多知道一件事", { exact: true })).toBeVisible();
  await picker.locator('a[href*="studio=threshold-map"]').click();
  await expect(page.locator("#threshold-map")).toBeVisible();
  await expect.poll(() => page.locator("#studio-panel-threshold-map").evaluate(el =>
    el.getBoundingClientRect().top - (document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0)
  )).toBeGreaterThanOrEqual(0);
  await page.goBack();
  await expect(page.locator("#decision-replay").getByText("现在多知道一件事", { exact: true })).toBeVisible();
  await picker.locator('a[href*="studio=cross-lens"]').click();
  await expect(page.locator("#cross-lens textarea")).toHaveValue("Keep the boundary example.");
  await studio.locator('a[href*="studio=all"]').first().click();
  for (const id of ["time-route", "decision-replay", "threshold-map", "cross-lens"]) {
    await expect(page.locator("#" + id)).toBeVisible();
  }
  await picker.locator('a[href*="studio=time-route"]').click();
  await page.emulateMedia({ media: "print" });
  for (const id of ["time-route", "decision-replay", "threshold-map", "cross-lens"]) {
    await expect(page.locator("#" + id)).toBeVisible();
  }
});

test("a link inside the replay reveals the threshold map", async ({ page }) => {
  await page.goto("/explore#decision-replay");
  await page.locator('#decision-replay a[href="#threshold-map"]').click();
  await expect(page.locator("#threshold-map")).toBeVisible();
  await expect(page.locator("#decision-replay")).toBeHidden();
});

test("all four tools remain readable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4173/zh/explore");
    for (const id of ["time-route", "decision-replay", "threshold-map", "cross-lens"]) {
      await expect(page.locator("#" + id)).toBeVisible();
    }
  } finally {
    await context.close();
  }
});

for (const [locale, width] of [["zh", 375], ["en", 1440]] as const) {
  test("studio fits enlarged text in " + locale, async ({ page }) => {
    await page.goto((locale === "zh" ? "/zh" : "") + "/explore#exploration-studio");
    await page.setViewportSize({ width, height: 1000 });
    await page.addStyleTag({ content: "html { font-size: 125%; }" });
    const studio = page.locator("#exploration-studio");
    await expect(studio).toBeVisible();
    expect(await studio.evaluate(el => [...el.querySelectorAll("*")].filter(item => {
      const rect = item.getBoundingClientRect();
      return rect.width > 0 && rect.right > innerWidth + 1;
    }).map(item => item.tagName))).toEqual([]);
  });
}

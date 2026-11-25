import { lifeNotes } from "../../lib/life-notes";
import { expect, test, type Page } from "./fixtures";

const pillars = ["work", "formula-1", "gaming", "life"];
const viewports = [
  { width: 1440, height: 900 },
  { width: 1024, height: 1366 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
  { width: 375, height: 812 },
];

function runtimeErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

for (const locale of ["", "/zh"]) for (const viewport of viewports) test(`Pillar rooms preserve content and fit ${viewport.width}px ${locale || 'en'}`, async ({ page }) => {
  const errors = runtimeErrors(page);
  await page.setViewportSize(viewport);
  for (const pillar of pillars) {
    await page.goto(`${locale}/${pillar}`);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator(".pillar-introduction")).toBeVisible();
    if (pillar === "life") await expect(page.locator(".journal-card")).toHaveCount(lifeNotes.length);
    else await expect(page.locator(".pillar-lenses li")).toHaveCount(3);
    if (pillar !== "life") await expect(page.locator(`.pillar-thread[aria-labelledby="${pillar}-thread"]`)).toBeVisible();
    await expect(page.locator(".pillar-related li")).toHaveCount(4);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(await page.locator(".pillar").getAttribute("data-pillar-variant")).toBe(pillar);
  }
  expect(errors).toEqual([]);
});

test("pillar content is complete without JavaScript and under reduced motion", async ({ browser, page }) => {
  const noJs = await browser.newContext({ javaScriptEnabled: false });
  const staticPage = await noJs.newPage();
  for (const locale of ["", "/zh"]) for (const pillar of pillars) {
    await staticPage.goto(`http://127.0.0.1:4173${locale}/${pillar}`);
    await expect(staticPage.locator("h1")).toBeVisible();
    if(pillar === "life") await expect(staticPage.locator(".journal-card")).toHaveCount(lifeNotes.length); else {await expect(staticPage.locator(".pillar-lenses li")).toHaveCount(3);await expect(staticPage.locator(`.pillar-thread[aria-labelledby="${pillar}-thread"] aside`)).toBeVisible();}
  }
  await noJs.close();
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const pillar of pillars) {
    await page.goto(`/${pillar}`);
    await expect(page.locator(".pillar-cover-art")).toBeVisible();
    await expect(page.locator(".pillar-cover-links a")).toHaveCount(3);
    await expect(page.locator(".pillar-related")).toBeVisible();
  }
});

test("language switching, cross-pillar paths, skip link, and focus remain functional", async ({ page }) => {
  await page.goto("/gaming");
  await page.locator(".language-menu summary").click();
  await page.locator(".language-link").click();
  await expect(page).toHaveURL(/\/zh\/gaming$/);
  await page.getByRole("link", { name: /工作与学习/ }).last().click();
  await expect(page).toHaveURL(/\/zh\/work$/);
  await page.goto("/life");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
  await page.keyboard.press("Tab");
  const focused = page.locator(":focus");
  await expect(focused).toBeVisible();
  expect(await focused.evaluate((node) => getComputedStyle(node).outlineStyle)).not.toBe("none");
});

test("homepage links and Phase C route-scroll restoration do not regress", async ({ page }) => {
  await page.goto("/");
  for (const pillar of pillars) await expect(page.getByRole("navigation", { name: "Footer chapters" }).locator(`a[href="/${pillar}"]`)).toBeVisible();
  await page.evaluate(() => scrollTo(0, 6000));
  await page.locator('details[data-mega="work"] > summary').click();
  await page.locator('details[data-mega="work"] .mega-overview').click();
  await expect(page).toHaveURL(/\/work$/);
  expect(await page.evaluate(() => scrollY)).toBeLessThanOrEqual(2);
  await page.locator(".brand").click();
  await expect(page).toHaveURL(/\/$/);
  await page.waitForTimeout(1200);
  expect(await page.evaluate(() => scrollY)).toBeLessThanOrEqual(2);
  await expect(page.locator("html")).toHaveAttribute("data-motion", "enhanced");
});

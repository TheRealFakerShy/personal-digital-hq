import { expect, test } from "./fixtures";
import { currentSnapshots } from "../../lib/current-snapshot";

const routes = ["about", "now", "contact"] as const;
const viewports = [{ width: 1440, height: 900 }, { width: 1024, height: 1366 }, { width: 768, height: 1024 }, { width: 390, height: 844 }, { width: 375, height: 812 }];

for (const viewport of viewports) test(`D2 pages are complete without overflow at ${viewport.width} × ${viewport.height}`, async ({ page }) => {
  await page.setViewportSize(viewport);
  for (const locale of ["", "/zh"]) for (const route of routes) {
    const errors: string[] = [];
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto(`${locale}/${route}`);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("main")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    expect(errors).toEqual([]);
  }
});

test("D2 pages retain complete semantic output without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const route of routes) { await page.goto(`/${route}`); await expect(page.locator("[data-profile-variant]")).toBeVisible(); await expect(page.locator("h2").first()).toBeVisible(); }
  await context.close();
});

test("Now is dated, Contact is bounded, and language switches preserve routes", async ({ page }) => {
  await page.goto("/now");
  await expect(page.locator(`.now-date time[datetime="${currentSnapshots.en.updatedAt}"]`)).toBeVisible();
  await expect(page.locator(".language-link")).toHaveAttribute("href", "/zh/now");
  await page.goto("/contact");
  await expect(page.locator('main a[href="https://github.com/TheRealFakerShy"]')).toBeVisible();
  await expect(page.locator("main .inquiry-desk form")).toHaveCount(1);
  await expect(page.locator(".contact-cues form,.contact-cues input,.contact-channel button")).toHaveCount(0);
});

test("Contact full-bleed bands do not overflow a stable scrollbar gutter", async ({ page }) => {
  await page.setViewportSize({ width: 1365, height: 768 });
  for (const route of ["/contact", "/zh/contact"]) {
    await page.goto(route);
    await page.addStyleTag({ content: "html { scrollbar-gutter: stable; } body { min-height: 200vh; }" });
    const layout = await page.locator(".contact-channel").evaluate((section) => {
      const rect = section.getBoundingClientRect();
      const style = getComputedStyle(section);
      return {
        documentWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
        left: rect.left,
        right: rect.right,
        background: style.backgroundColor,
        boxShadow: style.boxShadow,
      };
    });
    expect(layout.scrollWidth).toBeLessThanOrEqual(layout.documentWidth);
    expect(layout.left).toBeGreaterThanOrEqual(0);
    expect(layout.right).toBeLessThanOrEqual(layout.documentWidth);
    expect(layout.background).toBe("rgb(17, 17, 17)");
    expect(layout.boxShadow).not.toBe("none");
  }
});

test("reduced motion and keyboard focus preserve the composed pages", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/about");
  await expect(page.locator(".about-identities")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
});


import { expect, test, type Page } from "@playwright/test";

const viewports = [
  { width: 1440, height: 900 },
  { width: 1024, height: 1366 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
  { width: 375, height: 812 },
];

function collectRuntimeErrors(page: Page) {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

test("required viewports have complete content and no runtime or overflow errors", async ({
  page,
}) => {
  const errors = collectRuntimeErrors(page);
  for (const viewport of viewports) {
    await page.setViewportSize(viewport);
    await page.goto("/");
    await expect(page.locator("h1")).toContainText("One mind. Four signals.");
    await expect(page.locator(".signal-story")).toHaveCount(4);
    await expect(page.locator(".contact-closing")).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

test("the four signal states activate in document order", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  for (const signal of ["work", "formula-1", "gaming", "life"]) {
    const story = page.locator(`[data-signal="${signal}"]`);
    await story.scrollIntoViewIfNeeded();
    await page.evaluate((id) => {
      document
        .querySelector(`[data-signal="${id}"]`)
        ?.scrollIntoView({ block: "center" });
    }, signal);
    await expect(page.locator(".signal-engine")).toHaveAttribute(
      "data-active-signal",
      signal,
    );
    await expect(story).toHaveAttribute("aria-current", "true");
  }
});

test("reduced motion neutralizes movement and keeps the story complete", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".hero-copy")).toHaveCSS("transform", "none");
  await expect(page.locator(".hero .signal-core")).toHaveCSS(
    "transform",
    "none",
  );
  await expect(page.locator(".signal-story")).toHaveCount(4);
});

test("skip link and navigation remain keyboard accessible", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main-content")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator(".button--primary").first()).toBeFocused();
});

test("English and Chinese home routes receive equivalent enhancement", async ({
  page,
}) => {
  for (const route of ["/", "/zh"]) {
    await page.goto(route);
    await expect(page.locator("html")).toHaveAttribute("data-motion", "enhanced");
    await expect(page.locator(".signal-story")).toHaveCount(4);
    await expect(page.locator(".signal-engine")).toHaveAttribute(
      "data-active-signal",
      "work",
    );
  }
});

test("JavaScript-disabled pages retain all primary homepage content", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const route of ["/", "/zh"]) {
    await page.goto(`http://127.0.0.1:4173${route}`);
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator(".signal-story")).toHaveCount(4);
    await expect(page.locator(".contact-closing")).toBeVisible();
    await expect(page.locator("html")).not.toHaveAttribute("data-motion", "enhanced");
  }
  await context.close();
});

import { expect, test, type Page } from "./fixtures";
import { currentSnapshots } from "../../lib/current-snapshot";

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
    await expect(page.locator("h1")).toHaveText("Ronaldo Li");
    await expect(page.locator(".cover-headline")).toHaveText("One mind. Four signals.");
    await expect(page.locator(".signal-story")).toHaveCount(4);
    await expect(page.locator(".contact-closing")).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

test("the compact header activates after scrolling", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, 600));
  await expect(page.locator(".site-header")).toHaveClass(/is-scrolled/);
});

test("fine-pointer input is frame-coalesced into hero variables", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "enhanced");
  await page.mouse.move(1120, 360);
  await expect
    .poll(() =>
      page.locator(".hero").evaluate((hero) => {
        const x = (hero as HTMLElement).style.getPropertyValue("--pointer-x");
        const y = (hero as HTMLElement).style.getPropertyValue("--pointer-y");
        return Boolean(x && y && (x !== "0.000" || y !== "0.000"));
      }),
    )
    .toBe(true);
});

test("reduced motion ignores pointer input", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.mouse.move(1120, 360);
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  expect(
    await page.locator(".hero").evaluate((hero) => [
      (hero as HTMLElement).style.getPropertyValue("--pointer-x"),
      (hero as HTMLElement).style.getPropertyValue("--pointer-y"),
    ]),
  ).toEqual(["", ""]);
});

test("signal stage is sticky only on capable desktop layouts", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".signal-stage")).toHaveCSS("position", "sticky");
  for (const viewport of [
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
  ]) {
    await page.setViewportSize(viewport);
    await expect(page.locator(".signal-stage")).toHaveCSS("position", "relative");
  }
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
  await expect(page.locator(".hero .cover-photo img")).toHaveCSS(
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

test("homepage state is cleaned on navigation and reinitialized on return", async ({
  page,
}) => {
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, 6000));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(5000);
  await expect(page.locator(".site-header")).toHaveClass(/is-scrolled/);
  await page.locator('[data-mega="work"] > summary').press('Enter');
  await page.locator('[data-mega="work"] .mega-overview').click();
  await expect(page).toHaveURL(/\/work$/);
  await expect(page.locator("html")).not.toHaveAttribute("data-motion", "enhanced");
  await expect(page.locator(".site-header")).not.toHaveClass(/is-scrolled/);
  await page.locator(".brand").click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("html")).toHaveAttribute("data-motion", "enhanced");
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => window.scrollY)).toBeLessThanOrEqual(2);
  await expect(page.locator(".site-header")).not.toHaveClass(/is-scrolled/);
  await expect(page.locator(".signal-engine")).toHaveAttribute(
    "data-active-signal",
    "work",
  );
});

test("both locales avoid horizontal overflow on desktop and mobile", async ({
  page,
}) => {
  for (const route of ["/", "/zh"]) {
    for (const viewport of [
      { width: 1440, height: 900 },
      { width: 390, height: 844 },
      { width: 320, height: 850 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto(route);
      if (viewport.width === 320) {
        await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
        await expect(page.locator("html")).toHaveAttribute("data-motion", "enhanced");
      }
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        ),
      ).toBeLessThanOrEqual(0);
    }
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

test("lower-homepage regions progress through the C2 enhancement arc", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  for (const region of ["threads", "life", "now", "journey", "contact"]) {
    const section = page.locator(`[data-c2-region="${region}"]`);
    await section.scrollIntoViewIfNeeded();
    await expect(section).toHaveAttribute("data-in-view", "");
    await expect
      .poll(() =>
        section.evaluate((element) =>
          Number(
            (element as HTMLElement).style.getPropertyValue(
              "--section-progress",
            ),
          ),
        ),
      )
      .toBeGreaterThan(0);
  }
  await expect(page.locator("[data-c2-milestone][data-resolved]")).not.toHaveCount(0);
});

test("threads stay semantic and Now keeps one localized ISO date", async ({
  page,
}) => {
  for (const locale of ["en", "zh"] as const) {
    const snapshot = currentSnapshots[locale];
    await page.goto(locale === "en" ? "/" : "/zh");
    const threads = page.locator("[data-c2-thread]");
    await expect(threads).toHaveCount(3);
    for (let index = 0; index < 3; index += 1) {
      await expect(threads.nth(index)).toHaveAttribute("href", /.+/);
    }
    const time = page.locator(".now time");
    await expect(time).toHaveAttribute("datetime", snapshot.updatedAt);
    await expect(time).toHaveText(snapshot.displayDate);
  }
});

test("C2 uses layered desktop depth and a natural mobile flow", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await expect(page.locator(".thread").nth(1)).not.toHaveCSS("transform", "none");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".thread").nth(1)).toHaveCSS("transform", "none");
  await expect(page.locator(".field-notes")).toHaveCSS("min-height", "0px");
});

test("reduced motion keeps the warm design while neutralizing C2 travel", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".thread").nth(1)).toHaveCSS("transform", "none");
  await expect(page.locator(".life-atmosphere")).toHaveCSS("transform", "none");
  await expect(page.locator(".journey ol", { has: page.locator("li") })).toBeVisible();
  await expect(page.locator("[data-c2-milestone]")).toHaveCount(4);
});

test("deep-route teardown removes all C2 controller-owned state", async ({ page }) => {
  await page.goto("/");
  await page.locator('[data-c2-region="journey"]').scrollIntoViewIfNeeded();
  await expect(page.locator("html")).toHaveAttribute("data-c2", "enhanced");
  await page.locator('[data-mega="work"] > summary').press('Enter');
  await page.locator('[data-mega="work"] .mega-overview').click();
  await expect(page).toHaveURL(/\/work$/);
  expect(
    await page.evaluate(() => ({
      c2: document.documentElement.hasAttribute("data-c2"),
      inView: document.querySelectorAll("[data-in-view]").length,
      progress: Array.from(document.querySelectorAll<HTMLElement>("[data-c2-region]"))
        .filter((element) => element.style.getPropertyValue("--section-progress"))
        .length,
      resolved: document.querySelectorAll("[data-resolved]").length,
    })),
  ).toEqual({ c2: false, inView: 0, progress: 0, resolved: 0 });
});

import { expect, test } from "./fixtures";

test("wide editorial surfaces stay proportionate and the desktop header fits every destination on one row", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  for (const prefix of ["", "/zh"]) {
    await page.goto(prefix || "/");
    await expect(page.locator("#frame-studio-feature")).toBeVisible();
    expect((await page.locator(".editorial-cover").boundingBox())!.width).toBeLessThanOrEqual(1312);
    for (const invitation of await page.locator(".tour-invitation").all()) {
      expect((await invitation.boundingBox())!.width).toBeLessThanOrEqual(1184);
    }
    const nav = await page.locator(".mega-navigation > ul > li").evaluateAll(items => items.map(item => item.getBoundingClientRect().top));
    expect(nav).toHaveLength(7);
    expect(Math.max(...nav) - Math.min(...nav)).toBeLessThanOrEqual(1);
    for (const [path, selector] of [["/explore", ".atlas-hero"], ["/work", ".pillar-hero"], ["/formula-1", ".pillar-hero"], ["/gaming", ".pillar-hero"], ["/life", ".pillar-hero"]]) {
      await page.goto(prefix + path);
      expect((await page.locator(selector).first().boundingBox())!.width).toBeLessThanOrEqual(1312);
    }
  }
});

test("long-form intros put the art beside the title on desktop and below the text on phones", async ({ page }) => {
  for (const prefix of ["", "/zh"]) {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto(prefix + "/life/notes/a-branch-that-remembers");
    const heading = page.locator(".note-hero h1"), figure = page.locator(".note-hero-art");
    const wide = (await heading.boundingBox())!;
    expect((await figure.boundingBox())!.x).toBeGreaterThan(wide.x + wide.width);
    expect((await page.locator(".note-hero").boundingBox())!.height).toBeLessThan(490);
    await page.setViewportSize({ width: 320, height: 860 });
    await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
    const narrow = (await heading.boundingBox())!;
    expect((await figure.boundingBox())!.y).toBeGreaterThan(narrow.y + narrow.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
});

import { expect, test } from "./fixtures";
import { oneOrMore, sampleCount, wilsonInterval } from "../../lib/fishing-sample";

test("Wilson intervals handle edge samples and narrow for comparable larger samples", () => {
  expect(sampleCount("3.5")).toBeNull();
  expect(sampleCount("10001")).toBeNull();
  expect(sampleCount("0")).toBe(0);
  expect(wilsonInterval(2, 1)).toBeNull();
  expect(wilsonInterval(0, 0)).toBeNull();
  expect(wilsonInterval(0, 10)?.upper).toBeCloseTo(0.2775328, 6);
  expect(wilsonInterval(10, 10)?.lower).toBeCloseTo(0.7224672, 6);
  const small = wilsonInterval(1, 5)!;
  const large = wilsonInterval(20, 100)!;
  expect(small.lower).toBeCloseTo(0.0362241, 6);
  expect(small.upper).toBeCloseTo(0.6244654, 6);
  expect(large.upper - large.lower).toBeLessThan(small.upper - small.lower);
  expect(oneOrMore(0, 6)).toBe(0);
  expect(oneOrMore(1, 6)).toBe(1);
  expect(oneOrMore(0.2, 6)).toBeCloseTo(0.737856, 10);
});

for (const [locale, width] of [["zh", 375], ["en", 1440]] as const) {
  test("sample lab validates counts, changes precision and downloads in " + locale, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto((locale === "zh" ? "/zh" : "") + "/gaming/windows-and-chance#fishing-sample");
    await page.addStyleTag({ content: "html { font-size: 125%; }" });
    const lab = page.locator("#fishing-sample");
    await expect(page.locator('a[href="#fishing-sample-title"]')).toHaveCount(1);
    await expect(page.locator('a[href="#fishing-chain-title"]')).toHaveCount(1);
    const presets = lab.locator('div[role="group"] button');
    await presets.first().press("Enter");
    await expect(lab.getByRole("status")).toContainText("62.4%");
    await presets.last().click();
    await expect(lab.getByRole("status")).toContainText("20%");
    await expect(lab.getByRole("status")).not.toContainText("62.4%");
    const counts = lab.getByRole("textbox");
    await counts.first().fill("0");
    await expect(lab.getByRole("alert")).toBeVisible();
    await counts.first().fill("10");
    await counts.last().fill("0");
    await expect(lab.getByRole("status")).toContainText("27.8%");
    await lab.getByRole("slider").press("End");
    await expect(lab.getByRole("slider")).toHaveValue("30");
    const download = lab.getByRole("button", { name: locale === "zh" ? /下载这组计算/ : /Download this calculation/ });
    const [file] = await Promise.all([page.waitForEvent("download"), download.click()]);
    expect(file.suggestedFilename()).toBe("fishing-window-sample-" + locale + ".md");
    const fs = await import("node:fs/promises");
    expect(await fs.readFile((await file.path())!, "utf8")).toContain("Wilson 95%");
    expect(await lab.evaluate(el => [...el.querySelectorAll("*")].filter(item => {
      const r = item.getBoundingClientRect();
      return r.width > 0 && r.right > innerWidth + 1;
    }).length)).toBe(0);
    await lab.locator("summary").first().click();
    await expect(lab.locator("details[open] li")).toHaveCount(3);
  });
}

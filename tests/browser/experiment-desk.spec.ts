import { expect, test } from "./fixtures";

const path = "/explore/experiment-desk";

test("an edited district can be captured and reloaded in its source studio", async ({ page }) => {
  await page.goto("/explore/district");
  await page.getByRole("grid").getByRole("button", { name: /Row 2, column 3/ }).click();
  await expect(page.locator('[data-result="current"]')).toContainText("14 walk units");
  await page.getByRole("button", { name: "Save to Experiment Desk" }).click();
  await page.getByRole("link", { name: "Compare this run" }).click();
  await expect(page).toHaveURL(new RegExp(path + "\\?right="));
  const cards = page.locator('article[data-source="district"]');
  await expect(cards).toHaveCount(2);
  await expect(cards.nth(1)).toContainText("14 walk units");
  const notebook = page.getByRole("region", { name: "On this device" });
  await expect(notebook.getByRole("listitem")).toHaveCount(1);
  await cards.nth(1).getByRole("link", { name: "Reopen the original run" }).click();
  await expect(page.getByRole("grid").getByRole("button", { name: /Row 2, column 3, Covered walk/ })).toBeVisible();
});

test("a local note survives import, while the share URL carries only the snapshots", async ({ page, browser }) => {
  await page.goto(path + "?example=lunch#experiment-compare");
  await expect(page.getByRole("table")).toContainText("-12");
  await page.getByRole("button", { name: "Keep both on this device" }).click();
  const first = page.locator('article[data-source="relay"]').first();
  await first.getByText("Local note", { exact: true }).click();
  await first.getByRole("textbox", { name: "Experiment note" }).fill("Only the preparation staffing changed.");
  await first.getByRole("button", { name: "Save note" }).click();
  await expect(first.getByText("Note saved.")).toBeVisible();
  const file = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export local notebook" }).click();
  const download = await file;
  expect(download.suggestedFilename()).toBe("experiment-notebook.json");
  await page.getByRole("button", { name: "Share comparison" }).click();
  const share = await page.getByLabel("Comparison link").inputValue();
  expect(share).not.toContain("staffing");
  const translated = await page.getByRole("link", { name: "Open in Chinese" }).getAttribute("href");
  expect(translated).toBe(new URL(share.replace(path, "/zh" + path)).pathname + new URL(share).search + "#experiment-compare");
  const context = await browser.newContext();
  try {
    const other = await context.newPage();
    await other.goto("http://127.0.0.1:4173" + translated);
    await expect(other.getByRole("table")).toContainText("-12");
    await expect(other.getByText("本机笔记", { exact: true })).toHaveCount(0);
    await other.locator('input[type="file"]').setInputFiles((await download.path())!);
    await expect(other.getByText("本机笔记", { exact: true })).toHaveCount(2);
    const card = other.locator('article[data-source="relay"]').first();
    await card.getByText("本机笔记").click();
    await expect(card.getByRole("textbox", { name: "实验笔记" })).toHaveValue("Only the preparation staffing changed.");
  } finally {
    await context.close();
  }
});

test("both editions fit at 320 px and mixed-model comparisons retain each studio's units", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/zh" + path);
  await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
  await page.getByRole("combobox", { name: "方案 B" }).selectOption({ label: "决策风洞 · 速度优先" });
  await expect(page.getByRole("table")).toHaveCount(0);
  await expect(page.locator('article[data-source="wind"]')).toContainText("96.00 分");
  for (const url of ["/zh" + path, path]) {
    await page.goto(url);
    await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    }
  }
});

test("the starter comparison and the source links are available without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4173" + path);
    await expect(page.getByRole("heading", { name: "Experiment Desk", exact: true })).toBeVisible();
    await expect(page.getByRole("table")).toContainText("14 walk units");
    await expect(page.getByRole("link", { name: "Reopen the original run" })).toHaveCount(2);
  } finally {
    await context.close();
  }
});

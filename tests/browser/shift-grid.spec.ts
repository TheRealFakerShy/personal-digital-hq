import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures";

test("validates placements, suggests recovery and compares a completed shift", async ({ page }) => {
  await page.goto("/explore/shift-grid");
  const console = page.locator("#shift-console");
  const place = console.getByRole("button", { name: "Place job" });
  const slot = console.getByLabel("Start slot");
  const status = console.locator("p[role=status]");
  await expect(place).toBeEnabled();
  await console.getByRole("button", { name: /Release A/ }).click();
  await slot.selectOption("3");
  await place.click();
  await expect(status).toContainText("reserved for inspection");
  await slot.selectOption("2");
  await place.click();
  await console.getByRole("button", { name: "Hint" }).click();
  await expect(status).toContainText("Try removing or rescheduling Release A");
  await console.getByRole("button", { name: "Undo" }).click();
  await console.getByRole("button", { name: /Set A.s tyres/ }).click();

  for (const start of ["0", "5", "3", "7", "9"]) {
    await slot.selectOption(start);
    await place.click();
  }
  await expect(status).toContainText("Shift complete");
  await expect(console.getByText("Best on this device").locator("..")).toHaveText("Best on this device10");
  await console.getByText("Compare a shortest schedule · 0 slots apart").click();
  await expect(console.getByRole("table")).toBeVisible();
  await console.getByRole("button", { name: "Replay schedule" }).click();
  await expect(console.locator("output")).toHaveText("10/10", { timeout: 9000 });

  const pendingDownload = page.waitForEvent("download");
  await console.getByRole("button", { name: "Export CSV" }).click();
  const csv = await pendingDownload;
  expect(csv.suggestedFilename()).toBe("shift-grid-pit.csv");
  expect(await readFile(await csv.path(), "utf8")).toContain('"Release A","Pit lane",5,7,0,9');
  await page.reload();
  await expect(console.getByText("Shift complete · finish at 10")).toBeVisible();
  const puzzles = console.getByLabel("Puzzle");
  await puzzles.selectOption("ferry");
  await expect(console.getByRole("heading", { name: "The last ferry" })).toBeVisible();
  await puzzles.selectOption("pit");
  await expect(console.getByText("Shift complete · finish at 10")).toBeVisible();
});

test("shares a full layout between languages including on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 870 });
  await page.goto("/explore/shift-grid?board=1.pit.0.5.3.7.9#shift-console");
  const console = page.locator("#shift-console");
  await console.getByRole("button", { name: "Share schedule" }).click();
  await expect(console.getByLabel("Schedule link")).toHaveValue(/board=1\.pit\.0\.5\.3\.7\.9/);
  await console.getByRole("link", { name: "用中文继续" }).click();
  await expect(page).toHaveURL(/\/zh\/explore\/shift-grid\?board=1\.pit\.0\.5\.3\.7\.9/);
  await expect(console.getByText("排程完成 · 第 10 格")).toBeVisible();
  await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const grid = console.getByRole("region", { name: "调度表，可横向滚动" });
  expect(await grid.evaluate(element => element.scrollWidth > element.clientWidth)).toBe(true);
  await console.getByRole("button", { name: "清空调度表" }).click();
  await expect(page).toHaveURL(/\/zh\/explore\/shift-grid#shift-console$/);
});

test("all case briefs are readable without scripts and related material stays local", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    for (const prefix of ["", "/zh"]) {
      await page.goto("http://127.0.0.1:4173" + prefix + "/explore/shift-grid");
      const cases = page.locator("#shift-cases article");
      await expect(cases).toHaveCount(8);
      for (const card of await cases.all()) {
        await card.locator("summary").click();
        await expect(card.locator("details ul").first()).toBeVisible();
        await expect(card.locator("details a")).toHaveAttribute("href", new RegExp("^" + prefix + "/"));
      }
    }
  } finally {
    await context.close();
  }
});

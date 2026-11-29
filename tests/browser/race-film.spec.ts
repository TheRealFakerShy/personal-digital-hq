import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures";

const path = "/formula-1/race-film";

test("a stop and the adjacent timing line show distinct historical values", async ({ page }) => {
  await page.goto(path);
  const lap = page.getByRole("slider", { name: "Choose lap" });
  await expect(lap).toBeEnabled();
  await expect(lap).toHaveValue("48");
  await expect(page.getByText("−3.138", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Next lap" }).click();
  await expect(lap).toHaveValue("49");
  await expect(page.getByText("−19.231", { exact: false })).toBeVisible();
  await page.getByRole("button", { name: "Lap position", exact: true }).click();
  await expect(page.getByRole("img", { name: "Lap position, plotted by lap" })).toBeVisible();
  await lap.focus();
  await page.keyboard.press("End");
  await expect(lap).toHaveValue("70");
  await expect(page.getByText("+17.796", { exact: false })).toBeVisible();
  await page.getByText("See the full lap order", { exact: false }).click();
  await expect(page.getByRole("table").getByRole("rowheader", { name: "HAM", exact: true })).toBeVisible();
});

test("switching races loads its early bookmarks, and playing from the last lap rewinds", async ({ page }) => {
  await page.goto(path);
  await page.getByRole("combobox", { name: "Race", exact: true }).selectOption("britain-2024");
  const scene = page.getByRole("slider", { name: "Choose lap" });
  await expect(scene).toHaveValue("38");
  await page.getByRole("button", { name: /L52 · The final timing line/ }).click();
  await expect(scene).toHaveValue("52");
  await page.getByRole("combobox", { name: "Speed" }).selectOption("1");
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect(page.getByRole("button", { name: "Pause", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  expect(Number(await scene.inputValue())).toBeLessThan(15);
  const value = await scene.inputValue();
  await expect(scene).toHaveValue(value);
});

test("the iframe selected by the embed code is a working compact player", async ({ page, browser }) => {
  await page.goto("/zh" + path + "?film=1.singapore-2023.44.55.44.pace");
  await expect(page.getByRole("slider", { name: "选择圈次" })).toHaveValue("44");
  await page.getByRole("button", { name: "复制嵌入代码" }).click();
  const embedCode = await page.getByRole("textbox", { name: "嵌入代码" }).inputValue();
  const src = new URL(/src="([^"]+)"/.exec(embedCode)![1]);
  expect(src.pathname).toBe("/zh" + path + "/embed");
  expect(src.searchParams.get("film")).toBe("1.singapore-2023.44.55.44.pace");

  const context = await browser.newContext({ viewport: { width: 640, height: 900 } });
  try {
    const other = await context.newPage();
    await other.setContent(`<iframe title="Replay" width="600" height="820" src="http://127.0.0.1:4173${src.pathname}${src.search}"></iframe>`);
    const frame = other.frameLocator("iframe");
    await expect(frame.getByRole("heading", { name: "2023 新加坡" })).toBeVisible();
    const lap = frame.getByRole("slider", { name: "选择圈次" });
    await expect(lap).toHaveValue("44");
    await frame.getByRole("button", { name: "下一圈" }).click();
    await expect(lap).toHaveValue("45");
    await expect(frame.getByRole("link", { name: /打开完整回放/ })).toHaveAttribute("href", /1\.singapore-2023\.45\.55\.44\.pace/);
  } finally {
    await context.close();
  }
});

test("the downloadable CSV and same-origin API preserve late missing laps", async ({ page }) => {
  await page.goto(path + "?film=1.singapore-2023.62.63.4.gap");
  await expect(page.getByText("No timing", { exact: true })).toBeVisible();
  const file = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export comparison CSV" }).click();
  const download = await file;
  expect(download.suggestedFilename()).toBe("singapore-2023-RUS-NOR.csv");
  const rows = (await readFile(await download.path(), "utf8")).trim().split("\r\n");
  expect(rows).toHaveLength(63);
  expect(rows.at(-1)?.split(",")[9]).toBe("");
  const data = await page.evaluate(async () => (await fetch("/api/race-film/singapore-2023.json")).json());
  expect(data.race.laps).toHaveLength(62);
  expect(data.source.license).toBe("CC BY-NC-SA 4.0");
});

test("a static reader gets the default comparison and all three race files", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4173" + path);
    await expect(page.getByText("−3.138", { exact: false })).toBeVisible();
    await expect(page.locator("#film-archive a[href$='.json']")).toHaveCount(3);
    await expect(page.getByRole("heading", { name: "Race Film Room" })).toBeVisible();
  } finally {
    await context.close();
  }
});

test("the F1 editorial rail keeps tool cards, header and embedded graphs within useful widths", async ({ page }) => {
  for (const prefix of ["", "/zh"]) {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto(prefix + "/formula-1");
    const widths = await page.locator("[data-race-entry]").evaluateAll(items => items.map(item => item.getBoundingClientRect().width));
    expect(widths.length).toBeGreaterThanOrEqual(8);
    expect(Math.max(...widths)).toBeLessThanOrEqual(1312);
    await page.goto(prefix + "/formula-1/weather-lab");
    expect((await page.locator("main header").first().boundingBox())!.width).toBeLessThanOrEqual(1312);
    await page.goto(prefix + "/formula-1/strategy-review");
    await expect(page.locator("html")).toHaveAttribute("lang", prefix ? "zh-CN" : "en");
    expect((await page.locator("main header").first().boundingBox())!.width).toBeLessThanOrEqual(1312);
    await page.setViewportSize({ width: 320, height: 870 });
    for (const suffix of ["", "/embed"]) {
      await page.goto(prefix + path + suffix + "?film=1.hungary-2019.48.44.33.rank");
      await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
      const lap = page.getByRole("slider");
      await expect(lap).toBeEnabled();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    }
  }
});

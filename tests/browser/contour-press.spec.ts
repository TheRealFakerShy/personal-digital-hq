import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures";

test("a coastline comparison, colour and spacing survive sharing and export an actual PNG", async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!127\.0\.0\.1:4173(?:\/|$))/, request => request.abort());
  await page.goto("/life/edition-atelier");
  await page.getByRole("link", { name: "Open Contour Press" }).click();
  await page.getByRole("checkbox", { name: "Overlay +25 m shoreline" }).check();
  await expect(page.getByText(/At \+25 m.*2 land masses/)).toBeVisible();
  await page.getByLabel("Ink", { exact: true }).selectOption("cobalt");
  await page.getByLabel("Contour interval").selectOption("20");
  await page.getByRole("button", { name: "Play", exact: true }).click();
  const timeline = page.getByRole("slider", { name: "Contour progress" });
  await expect.poll(async () => Number(await timeline.inputValue())).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page.getByRole("button", { name: "Share print" }).click();
  const other = await context.newPage();
  await other.goto(await page.getByRole("textbox", { name: "Print link" }).inputValue());
  await expect(other.getByLabel("Ink", { exact: true })).toHaveValue("cobalt");
  await expect(other.getByLabel("Contour interval")).toHaveValue("20");
  await expect(other.getByRole("checkbox", { name: "Overlay +25 m shoreline" })).toBeChecked();
  const event = other.waitForEvent("download");
  await other.getByRole("button", { name: "Download PNG poster" }).click();
  const file = await event;
  const png = await readFile((await file.path())!);
  expect(png.readUInt32BE(16)).toBe(1600);
  expect(png.readUInt32BE(20)).toBe(1240);
  expect(png.length).toBeGreaterThan(20_000);
});

test("the narrow Chinese view supports keyboard surveying and editable recipe import", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/zh/life/contour-press");
  await page.getByRole("link", { name: "赤砂盆地" }).click();
  const pin = page.getByRole("button", { name: "地形取样点" });
  await expect(page.getByText("东 2400 m · 北 1800 m")).toBeVisible();
  await pin.press("Shift+ArrowRight");
  await expect(page.getByText("东 2775 m · 北 1800 m")).toBeVisible();
  await page.getByText("载入 JSON 配方").click();
  const paste = page.getByRole("textbox", { name: "粘贴配方" });
  await paste.fill("{bad");
  await page.getByRole("button", { name: "应用配方" }).click();
  await expect(page.getByText("这份配方无法载入，请检查文件内容。")).toBeVisible();
  await paste.fill(JSON.stringify({ version: 1, study: "red-basin", seed: 77, water: 100, relief: 85, spacing: 20, ink: "graphite", comparison: true }));
  await page.getByRole("button", { name: "应用配方" }).click();
  await expect(page.getByRole("slider", { name: "水位", exact: true })).toHaveValue("100");
  await expect(page.getByRole("navigation", { name: "页面导航" }).getByRole("link", { name: "English" }))
    .toHaveAttribute("href", /study=red-basin&seed=77&water=100/);
  await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
});

test("the six original prints and default survey are available without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("/life/contour-press");
    await expect(page.getByRole("heading", { name: "Contour Press" })).toBeVisible();
    const image = page.getByRole("img", { name: "Original terrain print" });
    await expect(image).toBeVisible();
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBe(480);
    const data = JSON.parse(await readFile("out/api/contour-press.json", "utf8"));
    expect(data.studies).toHaveLength(6);
    expect(Object.keys(data.inks)).toHaveLength(5);
    expect(data.coastOffset).toBe(25);
  } finally {
    await context.close();
  }
});

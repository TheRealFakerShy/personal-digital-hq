import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures";

const path = "/life/frame-studio";

test("the editor redraws at the selected ratio and draws both sides of the colour comparison", async ({ page }) => {
  await page.goto(path);
  const cropped = page.getByRole("img", { name: "Current crop and colour preview" });
  await expect(cropped).toBeVisible();
  await page.getByRole("button", { name: "4:5", exact: true }).click();
  await page.getByRole("combobox", { name: "Tone" }).selectOption("noir");
  await expect.poll(() => cropped.evaluate((node: HTMLCanvasElement) => node.width / node.height)).toBe(4 / 5);
  await expect.poll(() => cropped.evaluate((node: HTMLCanvasElement) => {
    const pixel = node.getContext("2d")!.getImageData(Math.floor(node.width / 2), Math.floor(node.height / 2), 1, 1).data;
    return pixel[0] === pixel[1] && pixel[1] === pixel[2] && pixel[3] === 255;
  })).toBe(true);
  const split = page.getByRole("slider", { name: "Original and graded divider" });
  await split.focus();
  await page.keyboard.press("End");
  await expect(split).toHaveValue("100");
  await expect.poll(() => cropped.locator("..").evaluate(node => getComputedStyle(node).getPropertyValue("--split").trim())).toBe("100%");
});

test("pointer placement and keyboard controls act on the same photo coordinates", async ({ page }) => {
  await page.goto(path);
  await page.getByRole("button", { name: "9:16", exact: true }).click();
  const source = page.locator("#frame-editor").getByRole("img", { name: /cyclist and wet pavement/ });
  await expect(source).toBeVisible();
  const horizontal = page.getByRole("slider", { name: "Horizontal position" });
  const box = (await source.boundingBox())!;
  await source.click({ position: { x: box.width * .96, y: box.height * .5 } });
  await expect(horizontal).toHaveValue("100");
  await horizontal.focus();
  await page.keyboard.press("Home");
  await expect(horizontal).toHaveValue("0");
});

test("pin two scenes, export a real PNG and restore shared edits in Chinese", async ({ page, browser }) => {
  await page.goto(path);
  await page.getByRole("button", { name: "The evening platform", exact: true }).click();
  await page.getByRole("button", { name: "Pin as A" }).click();
  await page.getByRole("button", { name: "The last ferry booth", exact: true }).click();
  await page.getByRole("button", { name: "Pin as B" }).click();
  await expect(page.locator("#frame-comparison canvas")).toHaveCount(2);
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export two-frame print" }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe("frame-studio-contact-sheet.png");
  const bytes = await readFile(await download.path());
  expect(bytes.subarray(1, 4).toString()).toBe("PNG");
  expect(bytes.readUInt32BE(16)).toBe(2100);
  await page.getByRole("button", { name: "Share recipe" }).click();
  const shared = new URL(await page.getByRole("textbox", { name: "Frame link" }).inputValue());
  expect(shared.searchParams.get("a")).toMatch(/^1\.platform/);
  expect(shared.searchParams.get("b")).toMatch(/^1\.harbour/);
  const alternate = await page.getByRole("link", { name: "用中文继续" }).getAttribute("href");
  expect(alternate).toBe("/zh" + shared.pathname + shared.search + shared.hash);
  const other = await browser.newContext();
  try {
    const viewer = await other.newPage();
    await viewer.goto(shared.origin + alternate);
    await expect(viewer.getByRole("button", { name: "末班船值班室", exact: true })).toHaveAttribute("aria-pressed", "true");
    await expect(viewer.locator("#frame-comparison")).toContainText("夜雨站台");
    await viewer.getByRole("button", { name: "继续编辑 A" }).click();
    await expect(viewer.getByRole("button", { name: "夜雨站台", exact: true })).toHaveAttribute("aria-pressed", "true");
    await viewer.reload();
    await expect(viewer.locator("#frame-comparison")).toContainText("末班船值班室");
  } finally {
    await other.close();
  }
});

test("a personal photo stays in the browser and exports its actual crop", async ({ page }) => {
  await page.goto(path);
  const input = page.locator('input[type="file"]');
  await expect(input).toBeEnabled();
  const requests: string[] = [];
  page.on("request", request => { if (["POST", "PUT", "PATCH"].includes(request.method())) requests.push(request.url()); });
  await input.setInputFiles({
    name: "not-a-public-asset.webp",
    mimeType: "image/webp",
    buffer: await readFile("public/frame-studio/crossing-thumb.webp"),
  });
  await expect(page.getByText("Photo opened on this device.")).toBeVisible();
  await expect(page.getByRole("img", { name: "Your imported photo" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Share recipe" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Pin as A" })).toHaveCount(0);
  await page.getByRole("button", { name: "1:1" }).click();
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export PNG" }).click();
  const bytes = await readFile(await (await pending).path());
  expect(bytes.readUInt32BE(16)).toBe(bytes.readUInt32BE(20));
  expect(bytes.readUInt32BE(16)).toBe(213);
  expect(requests).toEqual([]);
  await page.reload();
  await expect(page.getByRole("img", { name: "Your imported photo" })).toHaveCount(0);
});

test("the reading studies and their recipes export without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4173/zh" + path);
    await expect(page.getByRole("heading", { level: 1, name: "城市取景室" })).toBeVisible();
    await expect(page.locator("#frame-studies a[href*='?frame=']")).toHaveCount(10);
    await expect(page.getByRole("link", { name: /构图配方/ })).toHaveAttribute("href", "/api/frame-studio.json");
  } finally {
    await context.close();
  }
});

test("the tool keeps body width bounded, including pinned portraits and a wide frame", async ({ page }) => {
  const query = "?a=1.harbour.9x16.print.112.79.73.12&b=1.race.16x9.natural.103.50.20.0";
  for (const prefix of ["", "/zh"]) {
    for (const width of [320, 768, 1440]) {
      await page.setViewportSize({ width, height: 870 });
      await page.goto(prefix + path + query);
      await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
      await expect(page.locator("#frame-comparison canvas")).toHaveCount(2);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
  }
});

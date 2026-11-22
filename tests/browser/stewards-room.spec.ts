import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures";

test("a case supports evidence seeking, verdict reveal and a shareable clean replay", async ({ page, context }) => {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:4173(?:\/|$))/, route => route.abort());
  await page.goto("/formula-1");
  await page.getByRole("link", { name: /Open Stewards/ }).click();
  const files = page.getByRole("navigation", { name: "Case files" });
  await files.getByRole("link", { name: "The pass beyond the line" }).click();
  const desk = page.getByRole("region", { name: "The pass beyond the line" });
  await expect(desk.getByTestId("stewards-gap")).toHaveText("#07 ahead by 4.0 m");
  await expect(desk.getByRole("heading", { name: /Training decision/ })).toHaveCount(0);
  await desk.getByRole("button", { name: /Position swap/ }).click();
  await expect(desk.getByRole("slider", { name: "Scrub frames" })).toHaveValue("3");
  await expect(desk.getByTestId("stewards-gap")).toHaveText("#19 ahead by 3.0 m");
  await expect.poll(() => desk.locator("canvas").evaluate((canvas: HTMLCanvasElement) => {
    const pixels = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height).data;
    for (let index = 0; index < pixels.length; index += 4) {
      if (pixels[index] === 255 && pixels[index + 1] === 194 && pixels[index + 2] === 119) return true;
    }
    return false;
  })).toBe(true);
  await desk.getByRole("button", { name: "Order the place returned" }).click();
  await expect(desk.getByText("Your decision matches.")).toBeVisible();
  await desk.getByRole("button", { name: "Share this case" }).click();
  const link = await desk.getByRole("textbox", { name: "Copy case link" }).inputValue();
  const sharedPage = await context.newPage();
  await sharedPage.goto(link);
  const sharedCase = sharedPage.getByRole("region", { name: "The pass beyond the line" });
  await expect(sharedCase.getByRole("slider", { name: "Scrub frames" })).toHaveValue("0");
  await expect(sharedCase.getByRole("heading", { name: /Training decision/ })).toHaveCount(0);
  await sharedCase.getByRole("button", { name: "Play", exact: true }).click();
  await expect(sharedCase.getByRole("slider", { name: "Scrub frames" })).toHaveValue("4");
});

test("Chinese reconstructed frames are marked and the room fits a small screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/zh/formula-1/stewards-room?case=camera-gap");
  await page.getByRole("button", { name: /缺失区间/ }).click();
  await expect(page.getByText("推算帧 · 原画面缺失")).toBeVisible();
  await page.getByRole("button", { name: "补查证据再判" }).click();
  await expect(page.getByRole("heading", { name: /训练参考判定/ })).toBeVisible();
  await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  const data = JSON.parse(await readFile("out/api/stewards-room.json", "utf8"));
  expect(data.fictional).toBe(true);
  expect(data.cases).toHaveLength(6);
  for (const item of data.cases) {
    expect(item.frames).toHaveLength(5);
    expect(item.evidence).toHaveLength(3);
    expect(data.verdicts[item.verdict]).toBeDefined();
  }
});

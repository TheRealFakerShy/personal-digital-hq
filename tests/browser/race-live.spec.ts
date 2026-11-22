import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures";

test("live strategy carries in a garage plan, reveals one lap, resumes and shares a clean start", async ({ page }) => {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:4173(?:\/|$))/, route => route.abort());
  await page.goto("/formula-1/race-garage?circuit=yellow&budget=1");
  await page.getByRole("link", { name: /Challenge this plan in Live Strategy/ }).click();
  const desk = page.getByRole("region", { name: "Live strategy console" });
  await expect(desk.getByRole("combobox", { name: "Stop limit" })).toHaveValue("1");
  expect(new URL(page.url()).searchParams.get("calls")?.split(",")).toHaveLength(4);
  await expect(desk.getByRole("button", { name: "Lap 2 · Unrevealed" })).toBeDisabled();
  const run = desk.getByRole("button", { name: /Run this lap/ });
  for (let lap = 0; lap < 3; lap++) await run.click();
  await expect(desk.getByTestId("live-progress")).toContainText("3 / 12");
  await page.reload();
  await expect(desk.getByTestId("live-progress")).toContainText("3 / 12");
  await desk.getByRole("combobox", { name: "Pit call" }).selectOption("wet");
  await run.click();
  await expect(desk.getByRole("heading", { name: /Lap 4 .*Pit stop/ })).toBeVisible();
  for (let lap = 4; lap < 12; lap++) await run.click();
  await expect(desk.getByTestId("live-progress")).toContainText("12 / 12");
  await expect(desk.getByText("Time delta to plan")).toBeVisible();
  await expect(desk.getByText(/Plan on this lap/)).toBeVisible();
  const pending = page.waitForEvent("download");
  await desk.getByRole("button", { name: "Export lap CSV" }).click();
  const csv = await readFile((await (await pending).path())!, "utf8");
  expect(csv.split("\r\n")).toHaveLength(13);
  expect(csv.split("\r\n")[4]).toContain('"wet","wet"');
  await desk.getByRole("button", { name: "Share this challenge" }).click();
  const share = new URL(await desk.getByRole("textbox", { name: "Copy challenge link" }).inputValue());
  expect(share.searchParams.has("run")).toBe(false);
  expect(share.searchParams.get("seed")).toBe(new URL(page.url()).searchParams.get("seed"));
  await page.goto(share.href);
  await expect(desk.getByTestId("live-progress")).toContainText("0 / 12");
});

test("Chinese live strategy fits 320px at larger type and exports the rules", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/zh/formula-1/live-strategy?budget=0");
  await page.getByRole("button", { name: /执行本圈/ }).click();
  await expect(page.getByTestId("live-progress")).toContainText("1 / 12");
  await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  const api = JSON.parse(await readFile("out/api/live-strategy.json", "utf8"));
  expect(api.scenarioCount).toBe(12);
  expect(api.pitLaps).toEqual([4, 7, 10]);
});

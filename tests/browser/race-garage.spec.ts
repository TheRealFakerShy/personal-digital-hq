import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures";

test("a finished race carries its baseline into the garage and a selected plan replays", async ({ page }) => {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:4173(?:\/|$))/, route => route.abort());
  const calls = "attack.stay,manage.soft,save.stay,manage.wet";
  await page.goto("/formula-1/race-weekend?circuit=yellow&tyre=soft&calls=" + calls);
  await page.getByRole("link", { name: /Compare in Strategy Garage/ }).click();
  const desk = page.getByRole("region", { name: "Strategy garage" });
  await expect(desk).toContainText("576 matching plans");
  expect(new URL(page.url()).searchParams.get("calls")).toBe(calls);
  await desk.getByRole("combobox", { name: "Stop limit" }).selectOption("0");
  await expect(desk).toContainText("9 matching plans");
  await desk.getByRole("button", { name: "Next", exact: true }).click();
  await expect(desk.getByText("2 / 2")).toBeVisible();
  await desk.getByRole("listitem").first().getByRole("button").click();
  await desk.getByRole("button", { name: "Share selected plan" }).click();
  const shared = await desk.getByRole("textbox", { name: "Copy plan link" }).inputValue();
  await page.goto(shared);
  await expect(desk.getByText("2 / 2")).toBeVisible();
  await expect(desk.getByRole("listitem").first().getByRole("button")).toHaveAttribute("aria-pressed", "true");
  const slider = desk.getByRole("slider", { name: "Inspect lap" });
  await slider.press("Home");
  await expect(desk.getByTestId("garage-lap")).toContainText("Lap 1 · Dry");
  const pending = page.waitForEvent("download");
  await desk.getByRole("button", { name: "Download matching plans CSV" }).click();
  const report = await readFile((await (await pending).path())!, "utf8");
  expect(report.split("\r\n")).toHaveLength(10);
  expect(report).toContain("start_tyre");
  await desk.getByRole("link", { name: /Replay in Race Weekend/ }).click();
  await expect(page.getByTestId("weekend-progress")).toContainText("12/12");
  expect(new URL(page.url()).searchParams.get("calls")?.split(",").every(call => call.endsWith(".stay"))).toBe(true);
});

test("Chinese garage stays within 320px and loads a briefing with the matching cap", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/zh/formula-1/race-garage");
  await page.getByRole("link", { name: "载入任务 · 揭幕战冲刺" }).click();
  const desk = page.getByRole("region", { name: "策略车库" });
  await expect(desk.getByRole("combobox", { name: "最多停站" })).toHaveValue("0");
  await expect(desk).toContainText("9 套符合条件");
  await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  const data = JSON.parse(await readFile("out/api/race-garage.json", "utf8"));
  expect(data.plansPerScenario).toBe(576);
  expect(data.pitWindows).toEqual([4, 7, 10]);
  expect(data.briefs).toHaveLength(5);
});

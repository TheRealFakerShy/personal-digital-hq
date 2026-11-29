import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures";

test("garage handoff, six-condition scoring, lap seek, CSV and bilingual restore work without external requests", async ({ page }) => {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:4173(?:\/|$))/, route => route.abort());
  await page.goto("/formula-1/race-garage?circuit=yellow&budget=1");
  const handoff = page.getByRole("link", { name: /Stress-test rain and safety-car timing/ });
  await expect(handoff).toHaveAttribute("href", /[?&]budget=1&/);
  await handoff.click();
  const desk = page.getByRole("region", { name: "Weather test console" });
  await expect(desk).toContainText("90 plans × 6 conditions");
  await desk.getByRole("combobox", { name: "Ranking objective" }).selectOption("regret");
  await desk.getByRole("checkbox", { name: "Rain at lap 4" }).uncheck();
  await expect(desk).toContainText("90 plans × 5 conditions");
  await desk.getByRole("button", { name: /^Safety car, then rain/ }).click();
  await desk.getByRole("button", { name: "Lap 7 · Safety car" }).click();
  await expect(desk.getByTestId("weather-lap")).toHaveText("Lap 7 · Safety car");
  const pending = page.waitForEvent("download");
  await desk.getByRole("button", { name: "Download weather matrix CSV" }).click();
  expect((await readFile((await (await pending).path())!, "utf8")).split("\r\n")).toHaveLength(451);
  await desk.getByRole("button", { name: "Share plan" }).click();
  await expect(desk.getByRole("textbox", { name: "Copy link" })).toHaveValue(/rank=regret/);
  await page.getByRole("navigation", { name: "Page navigation" }).getByRole("link", { name: /简体中文/ }).click();
  await expect(page.getByRole("region", { name: "赛况压力测试台" })).toContainText("90 套预案 × 5 种赛况");
});

test("Chinese drill fits a narrow screen and the exported API matches its conditions", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/zh/formula-1/weather-lab");
  await page.getByRole("heading", { name: "手里没有备用胎" }).locator("..").getByRole("link").click();
  await expect(page.getByRole("region", { name: "赛况压力测试台" })).toContainText("9 套预案 × 3 种赛况");
  await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  const api = JSON.parse(await readFile("out/api/race-weather-lab.json", "utf8"));
  expect(api.conditions).toHaveLength(6);
  expect(api.conditions.find((item: { id: string }) => item.id === "crossover")).toMatchObject({ rainFromLap: 10, safetyCarFromLap: 7, safetyCarLaps: 2 });
});

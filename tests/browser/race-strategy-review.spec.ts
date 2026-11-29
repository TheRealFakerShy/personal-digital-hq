import { readFile } from "node:fs/promises";
import { readDataTable } from "../../lib/data-studio";
import { expect, test } from "./fixtures";

const review = "/formula-1/strategy-review";

test("multi-stop plans preserve the inspected lap, reload and replay every stop", async ({ page }) => {
  await page.goto(review + "?circuit=yellow&comparison=7-wet");
  const desk = page.getByRole("region", { name: "Race strategy comparison" });
  const slider = desk.getByRole("slider", { name: "Inspect lap" });
  await expect(slider).toBeEnabled();
  await slider.press("Home");
  await expect(slider).toHaveValue("1");
  await desk.getByRole("combobox", { name: "Pit stop count" }).selectOption("3");
  await expect(slider).toHaveValue("1");
  await desk.getByRole("button", { name: /^Lap 4 · Soft \/ Lap 7 · Medium \/ Lap 10 · Wet/ }).click();
  const swings = desk.getByRole("heading", { name: "Largest lap swings" }).locator("..");
  await swings.getByRole("button").first().click();
  await expect(slider).not.toHaveValue("1");
  await page.reload();
  await expect(desk.getByRole("combobox", { name: "Pit stop count" })).toHaveValue("3");
  await expect(desk.getByRole("button", { name: /^Lap 4 · Soft \/ Lap 7 · Medium \/ Lap 10 · Wet/ })).toHaveAttribute("aria-pressed", "true");
  await desk.getByRole("link", { name: /Replay B/ }).click();
  await expect(page.getByTestId("weekend-progress")).toContainText("12/12");
  expect(new URL(page.url()).searchParams.get("calls")).toBe("manage.stay,manage.soft,manage.medium,manage.wet");
});

test("compare a finished race, inspect a rain lap, download and replay B", async ({ page }) => {
  await page.goto("/formula-1/race-weekend?circuit=metro&tyre=soft&calls=attack.stay,manage.stay,manage.wet,save.stay");
  await page.getByRole("link", { name: /Compare pit strategies/ }).click();
  const desk = page.getByRole("region", { name: "Race strategy comparison" });
  const sameStop = desk.getByRole("button", { name: /^Lap 7 · Wet/ });
  await sameStop.click();
  await expect(desk.getByTestId("review-finish-delta")).toHaveText("0.00 s");
  await desk.getByRole("button", { name: /^Lap 10 · Wet/ }).click();
  await expect(desk.getByTestId("review-finish-delta")).toHaveText(/^\+/);
  await page.reload();
  await expect(desk.getByRole("button", { name: /^Lap 10 · Wet/ })).toHaveAttribute("aria-pressed", "true");
  const slider = desk.getByRole("slider", { name: "Inspect lap" });
  await expect(slider).toBeEnabled();
  await slider.press("Home");
  for (let count = 0; count < 6; count++) await slider.press("ArrowRight");
  await expect(desk.getByTestId("review-lap")).toContainText("Lap 7 · Rain");
  await expect(desk.getByText("Wet · Pit stop")).toBeVisible();
  const download = page.waitForEvent("download");
  await desk.getByRole("button", { name: "Download comparison CSV" }).click();
  const table = readDataTable(await readFile((await (await download).path())!, "utf8")).table;
  expect(table?.rows).toHaveLength(12);
  expect(table?.rows[6].slice(6, 10)).toEqual(["wet", "soft", "wet", ""]);
  await desk.getByRole("link", { name: /Replay B/ }).click();
  await expect(page.getByTestId("weekend-progress")).toContainText("12/12");
  expect(new URL(page.url()).searchParams.get("calls")).toBe("attack.stay,manage.stay,manage.stay,save.wet");
});

for (const [lang, width, colorScheme] of [["zh", 320, "light"], ["en", 320, "dark"], ["en", 1440, "dark"]] as const) {
  test(`the ${lang} review fits ${width}px with enlarged text`, async ({ page }, info) => {
    const zh = lang === "zh";
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ colorScheme });
    await page.goto((zh ? "/zh" : "") + review);
    await page.getByRole("link", { name: zh ? /载入对照.*安全车过后降雨/ : /Load comparison.*Safety car, then rain/ }).click();
    await expect(page.getByRole("combobox", { name: zh ? "赛况" : "Race scenario" })).toHaveValue("yellow");
    await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
    if (width === 320) {
      const plans = page.getByRole("combobox", { name: zh ? "方案 B" : "Plan B" });
      await expect(plans).toHaveValue("7-wet");
      await plans.selectOption("10-wet");
      await expect(plans).toHaveValue("10-wet");
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
    await page.getByTestId("review-lap").scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath("strategy.png") });
  });
}

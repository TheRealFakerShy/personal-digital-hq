import { readFile } from "node:fs/promises";
import { readDataTable } from "../../lib/data-studio";
import { expect, test } from "./fixtures";

const path = "/formula-1/race-weekend";

test("the qualifying result carries into a full race and the lap data downloads", async ({ page }) => {
  await page.goto("/formula-1/qualifying-desk?circuit=metro&release=0&prep=push");
  const launch = page.getByRole("link", { name: /Start the race from P\d/ });
  const position = (await launch.textContent())?.match(/P\d/)?.[0];
  await launch.click();
  const desk = page.getByTestId("race-weekend");
  await expect(desk.getByRole("combobox", { name: "Race scenario" })).toHaveValue("metro");
  await expect(desk.getByTestId("weekend-grid")).toHaveText(position!);
  const advance = desk.getByRole("button", { name: "Run the next three laps" });
  await advance.click();
  await advance.click();
  await desk.getByRole("combobox", { name: "Pit at the start of this stint" }).selectOption("wet");
  await advance.click();
  await expect(desk.getByTestId("weekend-tyre")).toContainText("Wet");
  await desk.getByRole("button", { name: "Undo last stint" }).click();
  await expect(desk.getByTestId("weekend-progress")).toContainText("6/12");
  await desk.getByRole("combobox", { name: "Pit at the start of this stint" }).selectOption("wet");
  await advance.click();
  await advance.click();
  await expect(desk.getByTestId("weekend-progress")).toContainText("12/12");
  await page.reload();
  await expect(desk.getByTestId("weekend-progress")).toContainText("12/12");
  await desk.getByRole("button", { name: /^Lap 7 · P/ }).click();
  await expect(desk.getByRole("slider", { name: "Replay lap" })).toHaveValue("7");
  await desk.getByRole("button", { name: "Play replay" }).click();
  await expect(desk.getByRole("slider", { name: "Replay lap" })).not.toHaveValue("7");
  const pending = page.waitForEvent("download");
  await desk.getByRole("button", { name: "Export lap CSV" }).click();
  const csv = readDataTable(await readFile((await (await pending).path())!, "utf8")).table;
  expect(csv?.rows).toHaveLength(12);
  expect(csv?.rows[6].slice(2, 4)).toEqual(["7", "rain"]);
  expect(csv?.rows[6][9]).toBe("wet");
});

for (const [locale, width, colorScheme] of [["zh", 320, "light"], ["en", 320, "dark"], ["en", 1440, "dark"]] as const) {
  test(`the ${locale} race fits ${width}px at enlarged text`, async ({ page }, info) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ colorScheme });
    await page.goto((locale === "zh" ? "/zh" : "") + path + "?calls=attack.stay,manage.medium,save.stay,attack.stay");
    await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
    const desk = page.getByTestId("race-weekend");
    await expect(desk.getByTestId("weekend-progress")).toContainText("12/12");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
    await desk.getByTestId("weekend-progress").scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath("timing.png") });
  });
}

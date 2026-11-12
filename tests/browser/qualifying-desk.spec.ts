import { readFile } from "node:fs/promises";
import { readDataTable } from "../../lib/data-studio";
import { expect, test } from "./fixtures";

const path = "/formula-1/qualifying-desk";

test("yellow flag, warm-up, fastest release, playback and CSV use the same session", async ({ page }) => {
  await page.goto(path);
  const desk = page.getByTestId("qualifying-desk");
  const scenario = desk.getByRole("combobox", { name: "Scenario" });
  const status = desk.getByTestId("qualifying-status");
  await scenario.selectOption("yellow");
  await expect(status).toHaveText("Yellow flag");
  const release = desk.getByRole("slider", { name: "Release time" });
  await release.press("Home");
  await expect(status).toHaveText(/^P\d$/);
  await scenario.selectOption("clock");
  await expect(status).toHaveText("Missed the cutoff");
  await desk.getByRole("button", { name: "Quick release" }).click();
  await release.press("ArrowLeft");
  await expect(release).toHaveValue("61");
  await expect(status).toHaveText(/^P\d$/);
  await expect(desk.getByText("0 s", { exact: true })).toBeVisible();
  await desk.getByText("Fastest valid lap for each warm-up").click();
  await expect(desk.getByText("No valid lap", { exact: true })).toHaveCount(2);
  await desk.getByRole("button", { name: "Load fastest Quick release plan" }).click();
  await expect(desk.getByRole("button", { name: "Quick release 22 s", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(status).toHaveText(/^P\d$/);

  const replay = desk.getByRole("slider", { name: "Replay time" });
  await desk.getByRole("button", { name: "Play", exact: true }).click();
  await expect(replay).not.toHaveValue("0");
  await desk.getByRole("button", { name: "Pause", exact: true }).click();
  await replay.press("End");
  await expect(replay).toHaveAttribute("aria-valuetext", /Valid lap$/);
  await expect(desk.getByRole("button", { name: "Play", exact: true })).toBeEnabled();

  const pending = page.waitForEvent("download");
  await desk.getByRole("button", { name: "Export all releases as CSV" }).click();
  const download = await pending;
  expect(download.suggestedFilename()).toBe("qualifying-clock.csv");
  const table = readDataTable(await readFile((await download.path())!, "utf8")).table;
  expect(table?.rows).toHaveLength(30);
  expect(table?.rows.find(row => row[1] === "push" && row[2] === "61")?.slice(2, 6)).toEqual(["61", "83", expect.any(String), "valid"]);
});

test("the Chinese challenges and share fallback restore exact settings", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("Unavailable")) } });
  });
  await page.goto("/zh" + path);
  await page.getByRole("link", { name: "载入冷胎过花岗岩弯" }).click();
  const desk = page.getByTestId("qualifying-desk");
  await expect(desk.getByRole("combobox", { name: "场景" })).toHaveValue("granite");
  await desk.getByRole("button", { name: "充分暖胎" }).click();
  await desk.getByRole("slider", { name: "出站时刻" }).press("ArrowLeft");
  const expected = await desk.getByTestId("qualifying-time").textContent();
  await desk.getByRole("button", { name: "复制方案链接" }).click();
  const shared = new URL(await desk.getByRole("textbox", { name: "方案链接" }).inputValue());
  await page.goto(shared.pathname + shared.search + shared.hash);
  await expect(desk.getByRole("slider", { name: "出站时刻" })).toHaveValue("54");
  await expect(desk.getByTestId("qualifying-time")).toHaveText(expected!);
});

for (const [locale, width, colorScheme] of [["zh", 320, "light"], ["en", 320, "dark"], ["en", 1440, "dark"]] as const) {
  test(`the ${locale} edition fits ${width}px with enlarged text`, async ({ page }, info) => {
    await page.emulateMedia({ colorScheme });
    await page.setViewportSize({ width, height: 950 });
    await page.goto((locale === "zh" ? "/zh" : "") + path);
    await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
    const desk = page.getByTestId("qualifying-desk");
    const scenario = desk.getByRole("combobox", { name: locale === "zh" ? "场景" : "Scenario" });
    await scenario.selectOption("yellow");
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
    await desk.scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath("console.png") });
  });
}

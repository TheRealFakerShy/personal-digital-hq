import { readFile } from "node:fs/promises";
import { readDataTable } from "../../lib/data-studio";
import { expect, test } from "./fixtures";

const path = "/gaming/fishing-window-lab";

test("both plans can be edited, replayed, shared, exported and plotted", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: () => Promise.reject(new Error("Clipboard unavailable")) },
    });
  });
  await page.goto(path);
  const lab = page.getByTestId("fishing-window-lab");
  const a = lab.getByTestId("window-single-a");
  const b = lab.getByTestId("window-single-b");
  await lab.getByRole("button", { name: "Copy A to B" }).click();
  const baseline = await a.textContent();
  await expect(b).toHaveText(baseline!);
  const setup = lab.getByRole("slider", { name: "Prerequisite bite" });
  await setup.press("End");
  await expect(setup).toHaveValue("100");
  await expect(a).toHaveText(baseline!);
  await expect(b).not.toHaveText(baseline!);
  const improved = await b.textContent();
  const cumulative = await lab.getByTestId("window-cumulative-b").textContent();
  await lab.getByRole("slider", { name: "Inspect action" }).press("End");
  await expect(lab.getByText("Simulated outcome", { exact: false })).toHaveCount(2);
  await lab.getByRole("button", { name: "Simulate again" }).click();
  await expect(lab.getByText("Seed 24")).toBeVisible();
  await expect(b).toHaveText(improved!);
  await expect(lab.getByTestId("window-cumulative-b")).toHaveText(cumulative!);

  await lab.getByRole("button", { name: "Copy experiment link" }).click();
  const shared = new URL(await lab.getByRole("textbox", { name: "Experiment link" }).inputValue());
  await page.goto(shared.pathname + shared.search + shared.hash);
  await expect(lab.getByText("Seed 24")).toBeVisible();
  await expect(b).toHaveText(improved!);
  const pending = page.waitForEvent("download");
  await lab.getByRole("button", { name: "Export comparison CSV" }).click();
  const csv = await readFile((await (await pending).path())!, "utf8");
  const table = readDataTable(csv).table;
  expect(table?.headers).toEqual(["windows", "A_caught_pct", "B_caught_pct", "A_no_catch_pct", "B_no_catch_pct"]);
  expect(table?.rows).toHaveLength(7);
  expect(table?.rows.at(-1)?.[0]).toBe("6");

  await lab.getByRole("button", { name: "Open in Data Studio" }).click();
  await expect(page).toHaveURL(/\/explore\/data-studio\?transfer=/);
  const studio = page.getByTestId("data-studio");
  await expect(studio.getByTestId("data-row-count")).toHaveText("7 of 7 records");
  await expect(studio.getByRole("combobox", { name: "Value column", exact: true }).locator("option:checked")).toHaveText("A_caught_pct");
  await expect(studio.getByRole("combobox", { name: "Compare column", exact: true }).locator("option:checked")).toHaveText("B_caught_pct");
});

for (const [locale, width, colorScheme] of [["zh", 320, "dark"], ["zh", 390, "light"], ["en", 320, "light"], ["en", 1440, "dark"]] as const) {
  test(`the ${locale} edition fits ${width}px in ${colorScheme} mode`, async ({ page }, info) => {
    await page.emulateMedia({ colorScheme });
    await page.setViewportSize({ width, height: 900 });
    await page.goto((locale === "zh" ? "/zh" : "") + path);
    await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
    const lab = page.getByTestId("fishing-window-lab");
    await expect(lab.getByRole("button", { name: locale === "zh" ? "恢复默认" : "Reset" })).toBeEnabled();
    await expect(page.getByRole("heading", { name: locale === "zh" ? "四组动手实验" : "Four experiments to try", exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
    await page.screenshot({ path: info.outputPath("hero.png") });
    await lab.getByRole("heading", { name: locale === "zh" ? "窗口结果" : "Window outcomes" }).scrollIntoViewIfNeeded();
    await page.screenshot({ path: info.outputPath("results.png") });
  });
}

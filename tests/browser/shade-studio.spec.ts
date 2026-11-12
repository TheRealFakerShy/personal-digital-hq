import { readFile } from "node:fs/promises";
import { readDataTable } from "../../lib/data-studio";
import { expect, test } from "./fixtures";

const path = "/life/shade-studio";

test("seasonal experiments, night, share and CSV keep the selected study in sync", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("Unavailable")) } });
  });
  await page.goto(path);
  const desk = page.getByTestId("shade-studio");
  const a = desk.getByTestId("shade-meters-a");
  const b = desk.getByTestId("shade-meters-b");
  await desk.getByRole("button", { name: "Follow a winter shadow" }).click();
  await expect(desk.getByRole("combobox", { name: "City" })).toHaveValue("beijing");
  await expect(desk.getByLabel("Date", { exact: true })).toHaveValue("2026-12-21");
  const winter = Number.parseFloat((await b.textContent())!);
  await desk.getByRole("button", { name: "The same block in summer" }).click();
  expect(Number.parseFloat((await b.textContent())!)).toBeLessThan(winter);
  await desk.getByRole("button", { name: "Follow a winter shadow" }).click();
  const clock = desk.getByRole("slider", { name: "Local time" });
  await clock.press("End");
  await expect(a).toHaveText("—");
  await expect(b).toHaveText("—");
  await desk.getByRole("button", { name: "Jump to greatest shade gain" }).click();
  await expect(b).not.toHaveText("—");
  const selectedTime = await clock.inputValue();
  await desk.getByRole("button", { name: "Copy study link" }).click();
  const shared = new URL(await desk.getByRole("textbox", { name: "Study link" }).inputValue());
  await page.goto(shared.pathname + shared.search + shared.hash);
  await expect(clock).toHaveValue(selectedTime);
  await expect(desk.getByRole("combobox", { name: "New structure" })).toHaveValue("tower");
  const pending = page.waitForEvent("download");
  await desk.getByRole("button", { name: "Export the day as CSV" }).click();
  const downloaded = await pending;
  const csv = readDataTable(await readFile((await downloaded.path())!, "utf8")).table;
  expect(csv?.rows).toHaveLength(57);
  expect(csv?.rows[0].slice(0, 6)).toEqual(["beijing", "2026-12-21", "06:00", "north", "tower", "24"]);
  expect(csv?.rows.at(-1)?.slice(-2)).toEqual(["", ""]);
});

test("the Chinese editorial cards link back to the chosen date, city and route", async ({ page }) => {
  await page.goto("/zh" + path);
  await page.getByRole("article").filter({ has: page.getByRole("heading", { name: "傍晚的影子走到哪儿" }) }).last()
    .getByRole("link", { name: "载入方案" }).click();
  const desk = page.getByTestId("shade-studio");
  await expect(desk.getByRole("combobox", { name: "城市" })).toHaveValue("ithaca");
  await expect(desk.getByRole("combobox", { name: "步行路线" })).toHaveValue("south");
  await expect(desk.getByRole("slider", { name: "当地时间" })).toHaveAttribute("aria-valuetext", "18:00");
});

for (const [locale, width, theme] of [["en", 320, "dark"], ["zh", 320, "light"], ["en", 1440, "dark"]] as const) {
  test(locale + " shade maps fit at " + width + "px with enlarged text", async ({ page }) => {
    await page.setViewportSize({ width, height: 940 });
    await page.emulateMedia({ colorScheme: theme });
    await page.goto((locale === "zh" ? "/zh" : "") + path);
    await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
    const desk = page.getByTestId("shade-studio");
    await expect(desk.getByRole("slider", { name: locale === "zh" ? "当地时间" : "Local time" })).toBeEnabled();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
  });
}

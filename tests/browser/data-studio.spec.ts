import type { Page, Download } from "@playwright/test";
import { readDataTable } from "../../lib/data-studio";
import { themeStorageKey } from "../../lib/theme";
import { expect, test } from "./fixtures";

const path = "/explore/data-studio";

async function open(page: Page, prefix = "") {
  await page.goto(prefix + path);
  const lab = page.getByTestId("data-studio");
  await expect(lab.getByRole("button", { name: prefix ? "导出图表 PNG" : "Export chart PNG" })).toBeEnabled();
  return lab;
}

async function bytes(download: Download) {
  const chunks: Buffer[] = [];
  for await (const part of (await download.createReadStream())!) chunks.push(Buffer.from(part));
  return Buffer.concat(chunks);
}

test("site datasets produce charts, inspect samples and retain original row numbers", async ({ page }) => {
  const lab = await open(page);
  await expect(lab.getByTestId("data-row-count")).toHaveText("100 of 100 records");
  await lab.getByRole("button", { name: "Harbour Loop reference lap" }).click();
  await expect(lab.getByLabel("Chart type")).toHaveValue("scatter");
  await expect(lab.getByLabel("X axis")).toHaveValue("0");
  await lab.getByRole("button", { name: "Next page" }).click();
  await expect(lab.locator("tbody tr").first()).toContainText("21");
  const inspect = lab.getByRole("slider", { name: "Inspect point" });
  await inspect.focus();
  await page.keyboard.press("End");
  const last = Number(await inspect.inputValue());
  await expect(lab.locator("output").filter({ hasText: "Source row " + (last + 1) })).toBeVisible();
  await lab.getByRole("button", { name: "Show this row in the table" }).click();
  await expect(lab.locator('tbody tr[data-current="true"] th')).toHaveText(String(last + 1));
  await lab.getByRole("button", { name: "Two pit strategies" }).click();
  await lab.getByLabel("Chart type").selectOption("histogram");
  await lab.getByLabel("Intervals").selectOption("6");
  await expect(lab.getByRole("slider", { name: "Inspect interval" })).toHaveAttribute("max", "5");
});

test("file and paste imports keep malformed replacements atomic and export only filtered rows", async ({ page }) => {
  const lab = await open(page);
  await lab.getByText("Import a table", { exact: true }).click();
  const paste = lab.getByLabel("Paste data with a header row");
  await paste.fill('id\tgroup\tvalue\n001\tA\t-2.50\n002\tB\t7\n003\tA\t\n004\tA\t=SUM(1)');
  await lab.getByRole("button", { name: "Load table" }).click();
  await expect(lab.getByTestId("data-row-count")).toHaveText("4 of 4 records");
  await lab.getByLabel("Filter column").selectOption("1");
  await lab.getByLabel("Filter value").selectOption({ label: "A" });
  await expect(lab.getByTestId("data-row-count")).toHaveText("3 of 4 records");
  const wait = page.waitForEvent("download");
  await lab.getByRole("button", { name: "Export current CSV" }).click();
  const exported = readDataTable((await bytes(await wait)).toString("utf8")).table;
  expect(exported?.rows).toEqual([["001", "A", "-2.50"], ["003", "A", ""], ["004", "A", "'=SUM(1)"]]);
  const file = lab.getByLabel("Upload CSV or TSV");
  await file.setInputFiles({ name: "broken.csv", mimeType: "text/csv", buffer: Buffer.from('x,y\n1,"missing') });
  await expect(lab.getByText(/Record 2\. Close quoted cells/)).toBeVisible();
  await expect(lab.getByTestId("data-row-count")).toHaveText("3 of 4 records");
  await file.setInputFiles({ name: "valid.csv", mimeType: "text/csv", buffer: Buffer.from("time,value\n0,1\n1,2") });
  await expect(lab.getByTestId("data-row-count")).toHaveText("2 of 2 records");
});

test("the downloaded chart is a PNG with the declared dimensions and plotted pixels", async ({ page }) => {
  const lab = await open(page);
  await lab.getByLabel("Chart type").selectOption("histogram");
  const wait = page.waitForEvent("download");
  await lab.getByRole("button", { name: "Export chart PNG" }).click();
  const buffer = await bytes(await wait);
  expect(buffer.subarray(0, 8)).toEqual(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  expect([buffer.readUInt32BE(16), buffer.readUInt32BE(20)]).toEqual([1600, 900]);
  const hasSeriesColour = await page.evaluate(async base64 => {
    const image = new Image();
    image.src = "data:image/png;base64," + base64;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0);
    const pixels = context.getImageData(140, 150, 1300, 630).data;
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 1] > 140 && pixels[i + 2] > 140 && pixels[i] < 145) return true;
    }
    return false;
  }, buffer.toString("base64"));
  expect(hasSeriesColour).toBe(true);
});

for (const [source, chartTitle, column] of [
  ["/work/queue-studio", "Current queue experiment", "A_wait_s"],
  ["/formula-1/stint-studio", "Current tyre strategy", "A_minus_B_s"],
  ["/formula-1/race-vault", "Current race telemetry", "speed_kmh"],
  ["/formula-1/circuit-workshop", "Custom reference name", "speed_kmh"],
] as const) {
  test(`transfers the current data from ${source}`, async ({ page }) => {
    await page.goto(source);
    if (source.endsWith("race-vault")) await page.getByLabel("Observed driver", { exact: true }).selectOption("1");
    if (source.endsWith("circuit-workshop")) {
      await page.getByLabel("Circuit name").fill(chartTitle);
      await page.getByRole("button", { name: "Generate reference lap" }).click();
    }
    await page.getByRole("button", { name: "Open in Data Studio", exact: true }).click();
    await page.waitForURL(url => url.pathname === path && url.searchParams.has("transfer"));
    const lab = page.getByTestId("data-studio");
    await expect(lab.getByRole("img", { name: chartTitle, exact: true })).toBeVisible();
    await expect(lab.getByRole("combobox", { name: "Value column", exact: true }).locator("option:checked")).toHaveText(column);
    if (source.endsWith("queue-studio")) await expect(lab.getByTestId("data-row-count")).toHaveText("60 of 60 records");
    if (source.endsWith("race-vault")) await expect(lab.getByLabel("Filter value").locator("option:checked")).toHaveText("2");
  });
}

for (const [prefix, width, theme] of [["", 1440, "dark"], ["/zh", 390, "light"], ["/zh", 320, "dark"]] as const) {
  test(`${prefix || "en"} ${width}px ${theme} fits at 125% text`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.addInitScript(({ key, theme }) => localStorage.setItem(key, theme), { key: themeStorageKey, theme });
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    const lab = await open(page, prefix);
    await page.addStyleTag({ content: "html { font-size:125% !important }" });
    await lab.getByText(prefix ? "导入自己的表格" : "Import a table", { exact: true }).click();
    const layout = await page.evaluate(() => ({
      viewport: innerWidth,
      document: document.documentElement.scrollWidth,
      wide: [...document.querySelectorAll("main *")].filter(element =>
        element.getBoundingClientRect().right > innerWidth + 1 && !element.closest("table"))
        .slice(0, 8).map(element => element.tagName + "." + String(element.className)),
    }));
    expect(layout.document, JSON.stringify(layout)).toBeLessThanOrEqual(layout.viewport + 1);
    const map = lab.getByTestId("data-plot");
    await map.scrollIntoViewIfNeeded();
    expect(await map.evaluate(canvas => (canvas as HTMLCanvasElement).getContext("2d")!.getImageData(0, 0, 1, 1).data[3])).toBe(255);
    await page.screenshot({ path: `data-studio-${width}.png` });
    expect(errors).toEqual([]);
  });
}

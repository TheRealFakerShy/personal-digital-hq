import { expect, test } from "./fixtures";

const path = "/life/signal-garden";

test("a drawn glider evolves, rewinds, branches and restores the pinned seed", async ({ page }) => {
  await page.goto(path + "#garden-console");
  await page.getByRole("button", { name: "Clear B", exact: true }).click();
  await expect(page.getByTestId("garden-population")).toHaveText("0");
  await page.getByLabel("Brush", { exact: true }).selectOption("glider");
  const canvas = page.getByLabel("B, editable garden", { exact: true });
  await canvas.click({ position: { x: 200, y: 150 } });
  await expect(page.getByTestId("garden-population")).toHaveText("5");
  await page.getByRole("button", { name: "Undo edit", exact: true }).click();
  await expect(page.getByTestId("garden-population")).toHaveText("0");
  await page.getByRole("button", { name: "Redo edit", exact: true }).click();
  await expect(page.getByTestId("garden-population")).toHaveText("5");
  await page.getByRole("button", { name: "Pin seed as A" }).click();
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByTestId("garden-generation")).toHaveText("4 / 256");
  await expect(page.getByTestId("garden-difference")).toHaveText("0");
  await page.getByRole("button", { name: "Branch from this frame" }).click();
  await expect(page.getByTestId("garden-generation")).toHaveText("0 / 256");
  await expect(page.getByTestId("garden-difference")).not.toHaveText("0");
  await page.getByRole("button", { name: "Restore A to B" }).click();
  await expect(page.getByTestId("garden-difference")).toHaveText("0");
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect(page.getByTestId("garden-generation")).not.toHaveText("0 / 256");
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page.getByRole("button", { name: "Rewind", exact: true }).click();
  await expect(page.getByTestId("garden-generation")).toHaveText("0 / 256");
});

test("sharing retains both seeds, edge rules, palette and frame across languages", async ({ page, browser }) => {
  await page.goto(path);
  await page.getByLabel("Starting pattern").selectOption("3");
  await page.getByRole("button", { name: "Pin seed as A" }).click();
  await page.getByLabel("Evolution rule").selectOption("seeds");
  await page.getByLabel("Connect opposite edges").uncheck();
  await page.getByLabel("Palette", { exact: true }).selectOption("2");
  await page.getByLabel("Evolution timeline").press("End");
  await page.getByRole("button", { name: "Share experiment" }).click();
  const url = await page.getByLabel("Experiment link", { exact: true }).inputValue();
  const context = await browser.newContext();
  try {
    const other = await context.newPage();
    await other.goto(url.replace("/life/", "/zh/life/"));
    await expect(other.getByLabel("演化规则", { exact: true })).toHaveValue("seeds");
    await expect(other.getByLabel("边缘首尾相连")).not.toBeChecked();
    await expect(other.getByLabel("配色", { exact: true })).toHaveValue("2");
    await expect(other.getByTestId("garden-generation")).toHaveText("256 / 256");
    await expect(other.getByRole("button", { name: "将 A 恢复到 B" })).toBeVisible();
    await other.getByRole("button", { name: "将 A 恢复到 B" }).click();
    await expect(other.getByLabel("演化规则", { exact: true })).toHaveValue("brain");
    await expect(other.getByLabel("边缘首尾相连")).toBeChecked();
  } finally { await context.close(); }
});

test("keyboard drawing, saved collection, imports and exports survive a reload", async ({ page }) => {
  await page.goto(path);
  await page.getByRole("button", { name: "Clear B", exact: true }).click();
  const canvas = page.getByLabel("B, editable garden", { exact: true });
  await canvas.focus();
  await canvas.press("Space");
  await canvas.press("ArrowRight");
  await canvas.press("Space");
  await expect(page.getByTestId("garden-population")).toHaveText("2");
  await page.getByLabel("Pattern name", { exact: true }).fill("My two cells");
  await page.getByRole("button", { name: "Save current pattern" }).click();
  await page.reload();
  await page.getByRole("button", { name: "My two cells", exact: true }).click();
  await expect(page.getByTestId("garden-population")).toHaveText("2");
  await page.getByText("Import an RLE pattern", { exact: true }).click();
  await page.getByLabel("RLE text", { exact: true }).fill("x = 3, y = 3, rule = B3/S23\nbo$2bo$3o!");
  await page.getByRole("button", { name: "Import pattern", exact: true }).click();
  await expect(page.getByTestId("garden-population")).toHaveText("5");
  for (const [name, filename] of [["Download artwork SVG", "signal-garden-0.svg"], ["Download artwork PNG", "signal-garden-0.png"], ["Download current RLE", "signal-garden.rle"], ["Download evolution CSV", "signal-garden.csv"]]) {
    const waiting = page.waitForEvent("download");
    await page.getByRole("button", { name, exact: true }).click();
    expect((await waiting).suggestedFilename()).toBe(filename);
  }
  await page.getByLabel("RLE text", { exact: true }).fill("x = 3, y = 3\n999999o!");
  await page.getByRole("button", { name: "Import pattern", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Import failed" })).toBeVisible();
  await expect(page.getByTestId("garden-population")).toHaveText("5");
});

test("six specimens fit both languages, themes and narrow enlarged text", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  for (const prefix of ["", "/zh"]) {
    await page.goto(prefix + path);
    for (const width of [320, 390, 768, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme: width % 3 ? "light" : "dark", reducedMotion: "reduce" });
      await page.evaluate(value => { document.documentElement.style.fontSize = value; }, width < 400 ? "125%" : "100%");
      for (let i = 0; i < 6; i++) {
        await page.getByLabel(prefix ? "起始图案" : "Starting pattern", { exact: true }).selectOption(String(i));
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      }
      await page.getByRole("button", { name: prefix ? "固定起点为 A" : "Pin seed as A" }).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
  }
  expect(errors).toEqual([]);
});

test("first-divergence navigation and custom rules remain reversible", async ({ page }) => {
  await page.goto(path + "?start=2#garden-console");
  await page.getByRole("button", { name: "Pin seed as A" }).click();
  await page.getByLabel("Evolution rule", { exact: true }).selectOption("life");
  await page.getByRole("button", { name: "Jump to first difference", exact: true }).click();
  await expect(page.getByTestId("garden-difference")).not.toHaveText("0");
  await expect(page.getByTestId("garden-generation")).not.toHaveText("0 / 256");
  await page.getByText("Design the birth and survival rules", { exact: true }).click();
  const birthZero = page.getByRole("group", { name: "Birth B", exact: true }).getByRole("checkbox", { name: "0", exact: true });
  await birthZero.check();
  await expect(page.getByLabel("Evolution rule", { exact: true })).toHaveValue("custom");
  await expect(page.getByTestId("garden-generation")).toHaveText("0 / 256");
  await page.getByRole("button", { name: "Undo edit", exact: true }).click();
  await expect(birthZero).not.toBeChecked();
  await expect(page.getByLabel("Evolution rule", { exact: true })).toHaveValue("life");
});

test("homepage and chapter entrances reach the new garden", async ({ page }) => {
  for (const route of ["/", "/zh", "/explore", "/zh/explore", "/life", "/zh/life", "/gaming", "/zh/gaming"]) {
    await page.goto(route);
    await expect(page.locator("#signal-garden-feature a")).toHaveAttribute("href", (route.startsWith("/zh") ? "/zh" : "") + path + "#garden-console");
  }
});

test("without JavaScript the specimen library, rule guide and dataset remain readable", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4173/zh" + path);
    await expect(page.getByRole("heading", { name: "信号花园", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "六组种子，六种追问", exact: true })).toBeVisible();
    await expect(page.getByLabel("起始图案", { exact: true })).toBeDisabled();
    await expect(page.getByRole("link", { name: "六组种子与规则（JSON）" })).toHaveAttribute("href", "/api/signal-garden.json");
  } finally { await context.close(); }
});

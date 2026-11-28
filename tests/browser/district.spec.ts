import { expect, test } from "./fixtures";

const path = "/explore/district";

test("keyboard editing restores the flooded crossing, and reference and edit history remain separate", async ({ page }) => {
  await page.goto(path);
  const map = page.getByRole("grid", { name: "District map" });
  const origin = map.getByRole("button", { name: /Row 3, column 1/ });
  const crossing = map.getByRole("button", { name: /Row 2, column 3/ });
  const result = page.locator('[data-result="current"]');
  await expect(crossing).toHaveAttribute("data-closed", "true");
  await expect(result).toHaveText("Unreachable");
  await expect(page.getByRole("button", { name: /Covered walk/ })).toHaveAttribute("aria-pressed", "true");
  await origin.focus();
  for (const key of ["ArrowUp", "ArrowRight", "ArrowRight", "Enter"]) await page.keyboard.press(key);
  await expect(crossing).toBeFocused();
  await expect(crossing).toHaveAttribute("data-tile", "r");
  await expect(result).toContainText("14 walk units");
  await page.getByRole("button", { name: "Pin current as reference" }).click();
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(result).toHaveText("Unreachable");
  await expect(page.locator('[data-result="reference"]')).toContainText("14 walk units");
  await page.getByRole("button", { name: "Reference", exact: true }).click();
  await expect(crossing).toHaveAttribute("data-tile", "r");
  await expect(crossing).toHaveAttribute("aria-disabled", "true");
  await page.getByRole("button", { name: "Current", exact: true }).click();
  await page.getByRole("button", { name: "Redo", exact: true }).click();
  await expect(result).toContainText("14 walk units");
});

test("an original chapter opens its study, local save restores the plan, and the shared link preserves both maps", async ({ page, browser }) => {
  await page.goto("/work/urban-systems");
  await page.getByRole("link", { name: /A campus shortcut everyone can use/ }).click();
  await expect(page.getByRole("combobox", { name: "Design brief", exact: true })).toHaveValue("campus");
  const stairs = page.getByRole("grid").getByRole("button", { name: /Row 3, column 3/ });
  await page.getByRole("button", { name: /Tree shade/ }).click();
  await stairs.focus();
  await stairs.press("Space");
  await expect(stairs).toHaveAttribute("data-tile", "s");
  await page.getByRole("button", { name: "Pin current as reference" }).click();
  await page.getByRole("button", { name: "Save on this device" }).click();
  await page.getByRole("button", { name: "Reset to original" }).click();
  await expect(stairs).toHaveAttribute("data-tile", "t");
  await page.getByRole("button", { name: "Open saved plan" }).click();
  await expect(stairs).toHaveAttribute("data-tile", "s");
  await page.getByRole("button", { name: "Share plan" }).click();
  const shared = await page.getByLabel("Share link").inputValue();
  const context = await browser.newContext();
  try {
    const other = await context.newPage();
    await other.goto(shared.replace(path, "/zh" + path));
    await expect(other.getByRole("combobox", { name: "设计任务", exact: true })).toHaveValue("campus");
    await expect(other.getByRole("grid").getByRole("button", { name: /第 3 行第 3 列，树荫步道/ })).toBeVisible();
    await expect(other.locator('[data-result="reference"]')).toContainText("步行单位");
    const download = other.waitForEvent("download");
    await other.getByRole("button", { name: "导出方案（JSON）" }).click();
    expect((await download).suggestedFilename()).toBe("district-campus.json");
  } finally {
    await context.close();
  }
});

test("the 12-walk matrix controls the map and stays inside enlarged 320px Chinese layouts", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/zh" + path);
  await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
  await page.getByText("对比全部 12 种步行情境").click();
  await expect(page.locator("[data-matrix-row]")).toHaveCount(12);
  await page.getByRole("button", { name: "普通晴天 · 市集 · 允许台阶" }).click();
  await expect(page.getByLabel("天气")).toHaveValue("dry");
  await expect(page.getByLabel("全程无台阶")).not.toBeChecked();
  await expect(page.locator('[data-result="current"]')).toContainText("14 步行单位");
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    expect(await page.getByRole("grid").evaluate(element => element.getBoundingClientRect().right)).toBeLessThan(320);
  }
});

test("all three briefs and the static starter map can be read without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4173" + path);
    await expect(page.getByRole("heading", { name: "District Workshop", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "A campus shortcut everyone can use", exact: true })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Design brief", exact: true })).toBeDisabled();
    await expect(page.getByRole("grid").getByRole("button")).toHaveCount(42);
  } finally {
    await context.close();
  }
});

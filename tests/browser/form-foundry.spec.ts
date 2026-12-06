import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures";
import { encodeFoundry, formPreset, initialFoundryView } from "../../lib/form-foundry";

const path = "/life/form-foundry";
test("the GPU preview draws a nonempty mesh, form edits undo, and both cameras stay synchronized", async ({ page }) => {
  await page.goto(path + "?form=0#foundry-console");
  await expect(page.locator('figure[data-renderer="webgl"]')).toHaveCount(1);
  const colours = await page.locator('#foundry-console canvas').evaluate(canvas => {
    const gl = (canvas as HTMLCanvasElement).getContext("webgl")!;
    const pixels = new Uint8Array(4 * gl.drawingBufferWidth * gl.drawingBufferHeight);
    gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    const colours = new Set<string>(); for (let i = 0; i < pixels.length; i += 128) colours.add(`${pixels[i]},${pixels[i + 1]},${pixels[i + 2]}`);
    return { count: colours.size, error: gl.getError() };
  });
  expect(colours.error).toBe(0); expect(colours.count).toBeGreaterThan(20);
  const original = await page.getByTestId("foundry-volume").innerText();
  await page.getByRole("button", { name: "Pin B as A", exact: true }).click();
  await page.getByLabel("Fullness", { exact: true }).press("End");
  await expect(page.getByTestId("foundry-volume")).not.toHaveText(original);
  await expect(page.getByRole("table", { name: "Geometry comparison" })).toBeVisible();
  await page.getByRole("button", { name: "Undo form edit", exact: true }).click();
  await expect(page.getByTestId("foundry-volume")).toHaveText(original);
  await page.getByRole("button", { name: "Redo form edit", exact: true }).click();
  await expect(page.getByTestId("foundry-volume")).not.toHaveText(original);
  await page.getByRole("application", { name: "A 3D view", exact: true }).press("ArrowRight");
  await expect(page.getByLabel("Yaw", { exact: true })).toHaveValue("40");
  await page.getByRole("button", { name: "Restore A to B", exact: true }).click();
  await expect(page.getByTestId("foundry-volume")).toHaveText(original);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.getByRole("button", { name: "Auto orbit", exact: true }).click();
  await expect(page.getByLabel("Yaw", { exact: true })).not.toHaveValue("40");
  await page.getByRole("button", { name: "Stop orbit", exact: true }).click();
  await expect(page.getByRole("button", { name: "Auto orbit", exact: true })).toHaveAttribute("aria-pressed", "false");
});

test("sharing and reload preserve both shapes, projection, section and lighting across languages", async ({ page, browser }) => {
  await page.goto(path + "?form=0");
  await page.getByRole("button", { name: "Pin B as A", exact: true }).click();
  await page.getByLabel("Form", { exact: true }).selectOption("4");
  await page.getByLabel("Colour", { exact: true }).selectOption("2");
  await page.getByLabel("Projection", { exact: true }).selectOption("1");
  await page.getByLabel("Open a horizontal section", { exact: true }).check();
  await page.getByLabel("Section height", { exact: true }).press("Home");
  await page.getByLabel("Light direction", { exact: true }).press("End");
  await page.getByRole("button", { name: "Share workbench", exact: true }).click();
  const url = await page.getByLabel("Workbench link", { exact: true }).inputValue();
  const context = await browser.newContext();
  try {
    const other = await context.newPage(); await other.goto(url.replace("/life/", "/zh/life/"));
    await expect(other.getByLabel("形体", { exact: true })).toHaveValue("4");
    await expect(other.getByLabel("配色", { exact: true })).toHaveValue("2");
    await expect(other.getByLabel("投影方式", { exact: true })).toHaveValue("1");
    await expect(other.getByLabel("打开水平剖切", { exact: true })).toBeChecked();
    await expect(other.getByLabel("剖切高度", { exact: true })).toHaveValue("-100");
    await expect(other.getByLabel("光源方向", { exact: true })).toHaveValue("345");
    await other.getByLabel("表面起伏", { exact: true }).press("End");
    await expect.poll(() => new URL(other.url()).searchParams.get("studio") !== new URL(url).searchParams.get("studio")).toBe(true);
    await other.reload(); await expect(other.getByLabel("表面起伏", { exact: true })).toHaveValue("24");
    await other.getByRole("button", { name: "将 A 恢复到 B", exact: true }).click();
    await expect(other.getByLabel("形体", { exact: true })).toHaveValue("0");
  } finally { await context.close(); }
});

test("named versions restore after reload and five export formats contain real data", async ({ page }) => {
  await page.goto(path + "?form=1");
  await page.getByLabel("Version name", { exact: true }).fill("The first pebble");
  await page.getByRole("button", { name: "Save this workbench", exact: true }).click();
  await page.getByLabel("Form", { exact: true }).selectOption("5");
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("ronaldoli-form-foundry-v1") ?? "{}").collection?.length)).toBe(1);
  await page.reload(); await page.getByRole("button", { name: "The first pebble", exact: true }).click();
  await expect(page.getByLabel("Form", { exact: true })).toHaveValue("1");
  for (const [name, filename] of [["Download B preview PNG", "form-foundry.png"], ["Download B wireframe SVG", "form-foundry-wireframe.svg"], ["Export B model OBJ", "form-foundry.obj"], ["Export B model STL", "form-foundry.stl"], ["Export settings JSON", "form-foundry-settings.json"]]) {
    const pending = page.waitForEvent("download"); await page.getByRole("button", { name, exact: true }).click();
    const download = await pending; expect(download.suggestedFilename()).toBe(filename);
    const bytes = await readFile((await download.path())!); expect(bytes.length).toBeGreaterThan(50);
    if (filename.endsWith("png")) expect([...bytes.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
    if (filename.endsWith("obj")) expect(bytes.toString()).toContain("\nvn ");
    if (filename.endsWith("stl")) expect(bytes.length).toBe(84 + bytes.readUInt32LE(80) * 50);
    if (filename.endsWith("json")) expect(JSON.parse(bytes.toString()).version).toBe(1);
  }
});

test("the wireframe fallback can edit and export when WebGL is unavailable", async ({ browser }) => {
  const context = await browser.newContext();
  try {
    await context.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...args: unknown[]) { return kind === "webgl" ? null : original.apply(this, [kind, ...args] as never); } as typeof original;
    });
    const page = await context.newPage(); await page.goto("http://127.0.0.1:4173" + path);
    await expect(page.locator('figure[data-renderer="wire"]')).toHaveCount(1);
    await page.getByLabel("Form", { exact: true }).selectOption("3");
    await expect(page.getByRole("application", { name: "B 3D view", exact: true }).locator("svg path")).toHaveAttribute("d", /^M/);
    const pending = page.waitForEvent("download"); await page.getByRole("button", { name: "Download B preview PNG", exact: true }).click();
    expect((await pending).suggestedFilename()).toBe("form-foundry.png");
  } finally { await context.close(); }
});

test("context loss switches to wireframe and restoration rebuilds the GPU buffers", async ({ page }) => {
  await page.goto(path);
  await expect(page.locator('figure[data-renderer="webgl"]')).toHaveCount(1);
  await page.locator('#foundry-console canvas').evaluate(canvas => {
    const gl = (canvas as HTMLCanvasElement).getContext("webgl")!, extension = gl.getExtension("WEBGL_lose_context")!;
    (window as unknown as { restoreFoundry: () => void }).restoreFoundry = () => extension.restoreContext(); extension.loseContext();
  });
  await expect(page.locator('figure[data-renderer="wire"]')).toHaveCount(1);
  await page.evaluate(() => (window as unknown as { restoreFoundry: () => void }).restoreFoundry());
  await expect(page.locator('figure[data-renderer="webgl"]')).toHaveCount(1);
  const restored = await page.locator('#foundry-console canvas').evaluate(canvas => {
    const gl = (canvas as HTMLCanvasElement).getContext("webgl")!, pixels = new Uint8Array(4 * gl.drawingBufferWidth * gl.drawingBufferHeight);
    gl.readPixels(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
    const colours = new Set<string>(); for (let i = 0; i < pixels.length; i += 128) colours.add(`${pixels[i]},${pixels[i + 1]},${pixels[i + 2]}`);
    return { error: gl.getError(), colours: colours.size };
  });
  expect(restored.error).toBe(0); expect(restored.colours).toBeGreaterThan(20);
});

test("all six forms and the comparison table fit both languages and five screen sizes", async ({ page }) => {
  const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
  for (const prefix of ["", "/zh"]) {
    await page.goto(prefix + path);
    for (const width of [320, 390, 768, 1440, 1920]) {
      await page.setViewportSize({ width, height: 950 });
      await page.emulateMedia({ colorScheme: width % 3 ? "light" : "dark", reducedMotion: "reduce" });
      await page.evaluate(size => { document.documentElement.style.fontSize = size; }, width < 400 ? "125%" : "100%");
      for (let form = 0; form < 6; form++) {
        await page.getByLabel(prefix ? "形体" : "Form", { exact: true }).selectOption(String(form));
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      }
      await page.getByRole("button", { name: prefix ? "固定 B 为 A" : "Pin B as A", exact: true }).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
  }
  expect(errors).toEqual([]);
});

test("native recent-studio choices keep all entrances usable with and without JavaScript", async ({ page, browser }) => {
  for (const route of ["/", "/zh", "/explore", "/zh/explore"]) {
    await page.goto(route);
    const choices = page.locator('details[name="recent-studios"]'); await expect(choices).toHaveCount(8);
    await expect(choices.nth(0)).toHaveAttribute("open", "");
    await choices.filter({has:page.locator("#echo-atlas-feature")}).locator("summary").press("Enter");
    await expect(page.locator("#echo-atlas-feature a")).toBeVisible();
    await expect(choices.nth(0)).not.toHaveAttribute("open", "");
    await choices.filter({has:page.locator("#signal-garden-feature")}).locator("summary").click(); await expect(page.locator("#signal-garden-feature a")).toBeVisible();
  }
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const other = await context.newPage(); await other.goto("http://127.0.0.1:4173/zh");
    await other.locator('details[name="recent-studios"]').filter({has:other.locator("#echo-atlas-feature")}).locator("summary").click();
    await expect(other.locator("#echo-atlas-feature a")).toBeVisible();
    await other.goto("http://127.0.0.1:4173/zh" + path);
    await expect(other.getByLabel("形体", { exact: true })).toBeDisabled();
    await expect(other.getByRole("heading", { name: "形态铸造室", exact: true })).toBeVisible();
    await expect(other.getByRole("link", { name: "六种起始配置与网格统计（JSON）" })).toHaveAttribute("href", "/api/form-foundry.json");
  } finally { await context.close(); }
});

test("bounded imports preserve the existing design and reduced motion blocks automatic orbit", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); await page.goto(path + "?form=0");
  await page.getByRole("button", { name: "Auto orbit", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Reduced motion" })).toBeVisible();
  await page.getByText("Restore a settings code or JSON", { exact: true }).click();
  await page.getByLabel("Settings code or JSON", { exact: true }).fill('{"version":2,"studio":"bad"}');
  await page.getByRole("button", { name: "Restore workbench", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "could not be restored" })).toBeVisible();
  await expect(page.getByLabel("Form", { exact: true })).toHaveValue("0");
  const code = encodeFoundry({ recipe: formPreset(5, 0), view: initialFoundryView, pinned: null });
  await page.getByLabel("Settings code or JSON", { exact: true }).fill(JSON.stringify({ version: 1, studio: code }));
  await page.getByRole("button", { name: "Restore workbench", exact: true }).click();
  await expect(page.getByLabel("Form", { exact: true })).toHaveValue("5");
});

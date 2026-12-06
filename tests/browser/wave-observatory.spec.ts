import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures";
import { decodeWave, encodeWave, initialWaveScene, wavePreset, type WaveScene } from "../../lib/wave-observatory";

const path = "/life/wave-observatory";
async function computed(page: import("@playwright/test").Page) { await expect(page.getByRole("button", { name: "Download field SVG", exact: true })).toBeEnabled(); }
async function seek(page: import("@playwright/test").Page, frame: number) {
  const input = page.locator('#wave-console input[type="range"][max="480"]');
  await input.evaluate((element, value) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(element, String(value));
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
  }, frame);
}
async function linkScene(page: import("@playwright/test").Page) {
  await page.getByRole("button", { name: "Share experiment", exact: true }).click();
  const url = new URL(await page.getByLabel("Experiment link", { exact: true }).inputValue()); return decodeWave(url.searchParams.get("wave"))!;
}

test("real field pixels, deterministic rewind, barrier strokes and undo remain usable", async ({ page }) => {
  await page.goto(path); await computed(page);
  const colours = await page.getByRole("application", { name: "Editable wave field" }).evaluate(canvas => {
    const pixels = (canvas as HTMLCanvasElement).getContext("2d")!.getImageData(0, 0, 960, 600).data, colours = new Set<string>();
    for (let i = 0; i < pixels.length; i += 128) colours.add(`${pixels[i]},${pixels[i + 1]},${pixels[i + 2]}`); return colours.size;
  }); expect(colours).toBeGreaterThan(40);
  const original = await page.getByTestId("wave-rms").innerText();
  await page.getByRole("button", { name: "Step forward", exact: true }).click(); await expect(page.getByLabel("Experiment timeline", { exact: true })).toHaveValue("181"); await computed(page);
  await page.getByRole("button", { name: "Step back", exact: true }).click(); await computed(page); await expect(page.getByTestId("wave-rms")).toHaveText(original);
  await page.getByLabel("Field tool", { exact: true }).selectOption("barrier");
  const canvas = page.getByRole("application", { name: "Editable wave field" }); await canvas.scrollIntoViewIfNeeded(); const bounds = (await canvas.boundingBox())!;
  await page.mouse.move(bounds.x + bounds.width * .5, bounds.y + bounds.height * .4); await page.mouse.down(); await page.mouse.move(bounds.x + bounds.width * .5, bounds.y + bounds.height * .65, { steps: 8 }); await page.mouse.up();
  await expect(page.getByLabel("Experiment timeline", { exact: true })).toHaveValue("0");
  expect((await linkScene(page)).recipe.walls.length).toBeGreaterThan(8);
  await page.getByRole("button", { name: "Undo experiment edit", exact: true }).click(); await computed(page); await expect(page.getByTestId("wave-rms")).toHaveText(original);
  await page.getByRole("button", { name: "Redo experiment edit", exact: true }).click(); await expect(page.getByRole("button", { name: "Clear extra barriers", exact: true })).toBeEnabled();
});

test("keyboard tools place timed pulses and probes while complete probe history is recomputed", async ({ page }) => {
  await page.goto(path); await computed(page);
  const canvas = page.getByRole("application", { name: "Editable wave field" });
  await canvas.press("Enter"); await computed(page);
  let scene = await linkScene(page); expect(scene.recipe.pulses).toEqual([[48 + 30 * 96, 181]]);
  await seek(page, 220); await computed(page);
  await page.getByLabel("Field tool", { exact: true }).selectOption("a"); await canvas.press("ArrowRight"); await canvas.press("ArrowRight"); await canvas.press("Enter"); await computed(page);
  scene = await linkScene(page); expect(scene.recipe.probes[0]).toBe(50 + 30 * 96); expect(scene.frame).toBe(220);
  const event = page.waitForEvent("download"); await page.getByRole("button", { name: "Export field JSON", exact: true }).click();
  const data = JSON.parse(await readFile((await (await event).path())!, "utf8"));
  expect(data.trace).toHaveLength(221); expect(data.trace.at(-1).a).toBe(data.field[scene.recipe.probes[0]]); expect(data.trace[0].a).toBe(0);
});

test("cross-language links and refresh preserve barriers, pulses, probes and display settings", async ({ page, context }) => {
  const scene: WaveScene = { ...initialWaveScene, recipe: { ...wavePreset(3), walls: [74 + 28 * 96], pulses: [[60 + 30 * 96, 150]] }, frame: 210, palette: 2, gain: 325, squared: true };
  await page.goto(path + "?wave=" + encodeURIComponent(encodeWave(scene))); await computed(page);
  expect(await linkScene(page)).toEqual(scene);
  const other = await context.newPage(); await other.goto("http://127.0.0.1:4173/zh" + path + "?wave=" + encodeURIComponent(encodeWave(scene)));
  await expect(other.getByLabel("实验时间轴", { exact: true })).toHaveValue("210"); await expect(other.getByLabel("显示量", { exact: true })).toHaveValue("1");
  await expect(other.getByLabel("配色", { exact: true })).toHaveValue("2"); await expect(other.getByLabel("显示增益", { exact: true })).toHaveValue("325");
  await seek(other, 230); await expect(other).toHaveURL(/230%2C2%2C325%2C1/); await other.reload();
  await expect(other.getByLabel("实验时间轴", { exact: true })).toHaveValue("230"); await expect(other.getByRole("button", { name: "清除自绘屏障", exact: true })).toBeEnabled();
});

test("all five downloads contain genuine field data and named versions survive a reload", async ({ page }) => {
  await page.goto(path); await computed(page);
  const original = await page.getByTestId("wave-rms").innerText();
  await page.getByLabel("Experiment name", { exact: true }).fill("A quiet crossing"); await page.getByRole("button", { name: "Save experiment", exact: true }).click();
  await page.getByLabel("Study", { exact: true }).selectOption("5"); await computed(page); await expect(page).toHaveURL(/5%2C100/); await page.reload(); await computed(page);
  await page.getByRole("button", { name: "A quiet crossing", exact: true }).click(); await computed(page); await expect(page.getByTestId("wave-rms")).toHaveText(original);
  for (const [button, kind] of [["Download field PNG", "png"], ["Download field SVG", "svg"], ["Export probe CSV", "csv"], ["Export field JSON", "field"], ["Export settings JSON", "settings"]]) {
    const event = page.waitForEvent("download"); await page.getByRole("button", { name: button, exact: true }).click(); const data = await readFile((await (await event).path())!);
    if (kind === "png") { expect([...data.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]); expect(data.readUInt32BE(16)).toBe(960); expect(data.readUInt32BE(20)).toBe(600); }
    if (kind === "svg") { expect(data.toString()).toContain("<svg"); expect(data.toString()).toContain("STEP 180"); }
    if (kind === "csv") expect(data.toString().trim().split("\n")).toHaveLength(182);
    if (kind === "field") { const json = JSON.parse(data.toString()); expect(json.field).toHaveLength(5760); expect(json.barriers).toHaveLength(5760); expect(json.trace).toHaveLength(181); expect(json.field.every(Number.isFinite)).toBe(true); }
    if (kind === "settings") { const json = JSON.parse(data.toString()); expect(json.version).toBe(1); expect(decodeWave(json.wave)?.recipe.preset).toBe(2); }
  }
});

test("six-version capacity, invalid imports and valid settings restoration preserve the experiment", async ({ page }) => {
  await page.goto(path); await computed(page);
  for (let i = 0; i < 6; i++) { await page.getByLabel("Experiment name", { exact: true }).fill(`Study ${i}`); await page.getByRole("button", { name: "Save experiment", exact: true }).click(); }
  await expect(page.getByRole("button", { name: "Save experiment", exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Remove Study 0", exact: true }).click(); await expect(page.getByRole("button", { name: "Save experiment", exact: true })).toBeEnabled();
  await page.getByText("Restore an experiment code or settings JSON", { exact: true }).click();
  await page.getByLabel("Experiment code or settings JSON", { exact: true }).fill('{"version":2,"wave":"bad"}'); await page.getByRole("button", { name: "Restore experiment", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "could not be restored" })).toBeVisible(); await expect(page.getByLabel("Study", { exact: true })).toHaveValue("2");
  await page.getByLabel("Experiment code or settings JSON", { exact: true }).fill(JSON.stringify({ version: 1, wave: encodeWave({ ...initialWaveScene, recipe: wavePreset(4), frame: 99 }) }));
  await page.getByRole("button", { name: "Restore experiment", exact: true }).click(); await expect(page.getByLabel("Study", { exact: true })).toHaveValue("4"); await expect(page.getByLabel("Experiment timeline", { exact: true })).toHaveValue("99");
});

test("the six studies fit both languages at five widths with enlarged text and no runtime errors", async ({ page }) => {
  const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
  for (const prefix of ["", "/zh"]) {
    await page.goto(prefix + path);
    for (const width of [320, 390, 768, 1440, 1920]) {
      await page.setViewportSize({ width, height: 950 }); await page.emulateMedia({ colorScheme: width % 3 ? "light" : "dark", reducedMotion: "reduce" });
      await page.evaluate(size => { document.documentElement.style.fontSize = size; }, width < 400 ? "125%" : "100%");
      for (let i = 0; i < 6; i++) { await page.getByLabel(prefix ? "场景" : "Study", { exact: true }).selectOption(String(i)); await expect(page.getByRole("button", { name: prefix ? "下载波场 SVG" : "Download field SVG", exact: true })).toBeEnabled(); expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width); }
    }
  } expect(errors).toEqual([]);
});

test("explicit playback advances and stops at the horizon while reduced motion keeps stepping available", async ({ page }) => {
  await page.goto(path); await computed(page); await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Play field", exact: true }).click(); await expect(page.getByRole("status").filter({ hasText: "Reduced motion" })).toBeVisible();
  await page.getByRole("button", { name: "Step forward", exact: true }).click(); await expect(page.getByLabel("Experiment timeline", { exact: true })).toHaveValue("181");
  await page.emulateMedia({ reducedMotion: "no-preference" }); await page.getByRole("button", { name: "Play field", exact: true }).click();
  await expect.poll(() => decodeWave(new URL(page.url()).searchParams.get("wave"))?.frame ?? 0).toBeGreaterThan(181);
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  const paused = await page.getByLabel("Experiment timeline", { exact: true }).inputValue();
  await expect.poll(() => String(decodeWave(new URL(page.url()).searchParams.get("wave"))?.frame)).toBe(paused);
  await page.reload(); await expect(page.getByLabel("Experiment timeline", { exact: true })).toHaveValue(paused); await computed(page);
  await seek(page, 476); await page.getByLabel("Playback pace", { exact: true }).selectOption("8"); await page.getByRole("button", { name: "Play field", exact: true }).click();
  await expect(page.getByLabel("Experiment timeline", { exact: true })).toHaveValue("480"); await expect(page.getByRole("button", { name: "Play field", exact: true })).toBeDisabled();
  await page.getByRole("button", { name: "Rewind", exact: true }).click(); await expect(page.getByRole("button", { name: "Play field", exact: true })).toHaveAttribute("aria-pressed", "false");
});

test("native studio entrances and full study reading remain available without JavaScript", async ({ page, browser }) => {
  for (const route of ["/", "/zh", "/explore", "/zh/explore", "/life", "/zh/life", "/gaming", "/zh/gaming"]) {
    await page.goto(route); await expect(page.locator("#wave-observatory-feature a")).toHaveAttribute("href", (route.startsWith("/zh") ? "/zh" : "") + path + "#wave-console");
  }
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const other = await context.newPage(); await other.goto("http://127.0.0.1:4173/zh" + path);
    await expect(other.getByRole("heading", { name: "波场观察室", exact: true })).toBeVisible(); await expect(other.getByLabel("场景", { exact: true })).toBeDisabled();
    await expect(other.locator("#wave-studies article")).toHaveCount(6); await expect(other.getByRole("link", { name: "六组场景、参数与参考读数（JSON）" })).toHaveAttribute("href", "/api/wave-observatory.json");
    await other.goto("http://127.0.0.1:4173/zh"); const choices = other.locator('details[name="recent-studios"]'); await expect(choices).toHaveCount(8);
    await choices.filter({has:other.locator("#wave-observatory-feature")}).locator("summary").click(); await expect(other.locator("#wave-observatory-feature a")).toBeVisible(); await choices.filter({has:other.locator("#form-foundry-feature")}).locator("summary").click(); await expect(other.locator("#form-foundry-feature a")).toBeVisible();
  } finally { await context.close(); }
});

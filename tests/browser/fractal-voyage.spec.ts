import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "./fixtures";
import { decodeFractal, encodeFractal, fractalColour, fractalEscape, fractalPoint, fractalPreset, fractalSpec, initialFractal, type FractalScene } from "../../lib/fractal-voyage";

const path = "/life/fractal-voyage";
async function ready(page: Page) { await expect(page.getByRole("button", { name: "Download paired PNG", exact: true })).toBeEnabled(); }
async function state(page: Page) { await page.getByRole("button", { name: "Share voyage", exact: true }).click(); return decodeFractal(new URL(await page.getByLabel("Voyage link", { exact: true }).inputValue()).searchParams.get("fractal"))!; }
async function pixels(page: Page, scene: FractalScene) {
  for (const [index, plane] of (["m", "j"] as const).entries()) {
    const spec = fractalSpec(plane, scene), spots = [[0, 0], [31, 37], [123, 91], [192, 152], [255, 191]].map(([x, y]) => [Math.min(x, spec.width - 1), Math.min(y, spec.height - 1)]);
    const actual = await page.locator("#fractal-console canvas").nth(index).evaluate((el, samples) => { const ctx = (el as HTMLCanvasElement).getContext("2d")!; return samples.map(([x, y]) => [...ctx.getImageData(x, y, 1, 1).data]); }, spots);
    const expected = spots.map(([x, y]) => [...fractalColour(fractalEscape(plane, fractalPoint(spec.view, x + .5, y + .5, spec.width, spec.height), spec.c, spec.iterations), spec.palette, spec.smooth), 255]);
    expect(actual).toEqual(expected);
  }
}

test("production worker chunks render both actual planes and release on navigation", async ({ page }) => {
  const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
  await page.goto(path); await ready(page);
  await expect(page.locator('#fractal-console figure[data-renderer="worker"]')).toHaveCount(2);
  await pixels(page, initialFractal); expect(page.workers()).toHaveLength(2);
  await page.getByRole("link", { name: "Ronaldo Li, home", exact: true }).click(); await expect.poll(() => page.workers().length).toBe(0); expect(errors).toEqual([]);
});

test("cooperative fallback renders correctly when worker creation is unavailable", async ({ page }) => {
  await page.addInitScript(() => { window.Worker = class { constructor() { throw new Error("Worker unavailable for this test"); } } as unknown as typeof Worker; });
  const scene = { ...initialFractal, quality: 0 }; await page.goto(path + "?fractal=" + encodeURIComponent(encodeFractal(scene))); await ready(page);
  await expect(page.locator('#fractal-console figure[data-renderer="cooperative"]')).toHaveCount(2); await pixels(page, scene);
});

test("rapid scene changes cancel old images and preserve the latest exported scene", async ({ page }) => {
  await page.goto(path); await ready(page);
  await page.getByLabel("Image detail", { exact: true }).selectOption("2"); await page.getByLabel("Iteration limit", { exact: true }).selectOption("768");
  for (const i of [1, 6, 4, 3]) await page.getByLabel("Eight waypoints", { exact: true }).selectOption(String(i));
  await page.getByLabel("Image detail", { exact: true }).selectOption("0"); await page.getByLabel("Palette", { exact: true }).selectOption("1"); await ready(page);
  const scene = await state(page); expect(scene.c).toEqual(fractalPreset(3).c); expect(scene.quality).toBe(0); expect(scene.palette).toBe(1); await pixels(page, scene);
  await page.waitForTimeout(350); await pixels(page, scene);
});

test("keyboard zoom, pan, picking and undo edit the linked coordinates", async ({ page }) => {
  await page.goto(path); await ready(page); const m = page.getByRole("application", { name: "Parameter plane", exact: true });
  await m.press("+"); await ready(page); expect((await state(page)).m.span).toBe(1.7);
  await m.press("ArrowRight"); await ready(page); expect((await state(page)).m.x).toBeCloseTo(-.3375);
  await m.press("Enter"); await ready(page); expect((await state(page)).c).toEqual([-.3375, 0]);
  await page.getByRole("button", { name: "Undo view edit", exact: true }).click(); await ready(page); expect((await state(page)).c).toEqual(initialFractal.c);
  await page.getByRole("button", { name: "Redo view edit", exact: true }).click(); await ready(page); expect((await state(page)).c).toEqual([-.3375, 0]);
  const j = page.getByRole("application", { name: "Julia plane", exact: true }); await j.scrollIntoViewIfNeeded(); const box = (await j.boundingBox())!;
  await page.mouse.move(box.x + box.width * .5, box.y + box.height * .5); await page.mouse.down(); await page.mouse.move(box.x + box.width * .6, box.y + box.height * .55, { steps: 4 }); await page.mouse.up(); await ready(page);
  expect((await state(page)).j.x).toBeCloseTo(-.34, 1);
});

test("a pointer pick changes c while double-click zoom keeps it fixed", async ({ page }) => {
  await page.goto(path); await ready(page); const m = page.getByRole("application", { name: "Parameter plane", exact: true });
  await m.dblclick({ position: { x: 150, y: 130 } }); await ready(page); await page.waitForTimeout(400);
  const zoomed = await state(page); expect(zoomed.c).toEqual(initialFractal.c); expect(zoomed.m.span).toBe(1.7);
  await page.getByRole("button", { name: "Play orbit", exact: true }).click();
  await m.click({ position: { x: 140, y: 120 } }); await expect.poll(async () => (await state(page)).c).not.toEqual(initialFractal.c); await ready(page); await pixels(page, await state(page));
  await expect(page.getByRole("button", { name: "Play orbit", exact: true })).toBeVisible();
  const edge = { ...initialFractal, quality: 0, m: { x: 3, y: 0, span: 1 } }; await page.goto(path + "?fractal=" + encodeURIComponent(encodeFractal(edge))); await ready(page); await m.scrollIntoViewIfNeeded(); const box = (await m.boundingBox())!;
  await page.mouse.move(box.x + box.width * .6, box.y + box.height * .5); await page.mouse.down(); await page.mouse.move(box.x + box.width * .4, box.y + box.height * .5, { steps: 4 }); await page.mouse.up();
  await expect(m).toHaveCSS("transform", "matrix(1, 0, 0, 1, 0, 0)"); expect((await state(page)).m).toEqual(edge.m);
});

test("orbit steps, playback and the numerical table agree with a two-cycle", async ({ page }) => {
  await page.goto(path + "?waypoint=3"); await ready(page);
  await page.getByRole("button", { name: "Next orbit step", exact: true }).click(); expect((await state(page)).frame).toBe(1);
  await page.getByText("Inspect the orbit step by step", { exact: true }).click(); const row = page.locator('#fractal-console tbody tr[aria-current="step"]');
  await expect(row.locator("td").nth(1)).toHaveText("-1");
  await page.getByRole("button", { name: "Play orbit", exact: true }).click(); await expect.poll(async () => (await state(page)).frame).toBeGreaterThan(1);
  await page.getByRole("button", { name: "Pause orbit", exact: true }).click(); await page.getByLabel("Orbit timeline", { exact: true }).fill("32");
  expect((await state(page)).frame).toBe(32); await expect(row.locator("td").nth(1)).toHaveText("0");
});

test("reduced motion keeps orbit playback manual", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); await page.goto(path + "?waypoint=3"); await ready(page);
  await page.getByRole("button", { name: "Play orbit", exact: true }).click(); await expect(page.getByRole("status", { name: "Voyage messages", exact: true })).toContainText("Reduced motion");
  expect((await state(page)).frame).toBe(0); await page.getByRole("button", { name: "Next orbit step", exact: true }).click(); expect((await state(page)).frame).toBe(1);
});

test("all five exports contain the completed view and genuine numerical records", async ({ page }) => {
  const scene = { ...fractalPreset(3), quality: 0 }; await page.goto(path + "?fractal=" + encodeURIComponent(encodeFractal(scene))); await ready(page);
  for (const [label, kind] of [["Download paired PNG", "png"], ["Download orbit SVG", "svg"], ["Export orbit CSV", "orbit"], ["Export plane samples CSV", "samples"], ["Export settings JSON", "json"]]) {
    const event = page.waitForEvent("download"); await page.getByRole("button", { name: label, exact: true }).click(); const bytes = await readFile((await (await event).path())!);
    if (kind === "png") { expect([...bytes.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]); expect(bytes.readUInt32BE(16)).toBe(548); expect(bytes.readUInt32BE(20)).toBe(312); }
    if (kind === "svg") { expect(bytes.toString()).toContain('<svg'); expect(bytes.toString()).toContain('640 720'); }
    if (kind === "orbit") { const rows = bytes.toString().trim().split("\n"); expect(rows).toHaveLength(34); expect(rows[2].split(",")[1]).toBe("-1"); }
    if (kind === "samples") { expect(bytes.toString().trim().split("\n")).toHaveLength(1537); expect(bytes.toString()).toContain("smooth_escape_index"); }
    if (kind === "json") expect(decodeFractal(JSON.parse(bytes.toString()).fractal)).toEqual(scene);
  }
});

test("shared coordinates and orbit frame survive language switching, reload and saved versions", async ({ page, context }) => {
  await page.goto(path + "?waypoint=3"); await ready(page); await page.getByRole("button", { name: "Next orbit step", exact: true }).click(); const scene = await state(page);
  await page.getByLabel("Voyage name", { exact: true }).fill("Cycle postcard"); await page.getByRole("button", { name: "Save voyage", exact: true }).click();
  await page.getByLabel("Eight waypoints", { exact: true }).selectOption("2"); await ready(page); await page.reload(); await ready(page); await page.getByRole("button", { name: "Cycle postcard", exact: true }).click(); await ready(page); expect(await state(page)).toEqual(scene);
  const url = new URL(await page.getByLabel("Voyage link", { exact: true }).inputValue()); url.pathname = "/zh" + path; const other = await context.newPage(); await other.goto(url.href);
  await expect(other.getByRole("button", { name: "下载双图 PNG", exact: true })).toBeEnabled(); await expect(other.getByLabel("轨道时间轴", { exact: true })).toHaveValue("1");
  await other.reload(); await expect(other.getByRole("button", { name: "下载双图 PNG", exact: true })).toBeEnabled(); await expect(other.getByLabel("轨道时间轴", { exact: true })).toHaveValue("1");
});

test("bounded imports, numeric validation, eight visits and six saved versions preserve usable scenes", async ({ page }) => {
  await page.goto(path); await ready(page); await page.getByText("Exact coordinates and voyage restoration", { exact: true }).click();
  await page.getByLabel("c real", { exact: true }).fill("9"); await page.getByRole("button", { name: "Apply parameter c", exact: true }).click(); await expect(page.getByRole("status", { name: "Voyage messages", exact: true })).toContainText("Check bounds"); expect((await state(page)).c).toEqual(initialFractal.c);
  await page.getByLabel("Voyage code or settings JSON", { exact: true }).fill('{"version":2,"fractal":"invalid"}'); await page.getByRole("button", { name: "Restore voyage", exact: true }).click(); await expect(page.getByRole("status", { name: "Voyage messages", exact: true })).toContainText("could not be read");
  for (let i = 0; i < 8; i++) { await page.getByLabel("Eight waypoints", { exact: true }).selectOption(String(i)); await page.getByLabel("Image detail", { exact: true }).selectOption("0"); await ready(page); }
  await expect(page.locator("#fractal-console").getByText("LOCAL WAYPOINTS 8 / 8", { exact: true })).toBeVisible();
  for (let i = 0; i < 6; i++) { await page.getByLabel("Voyage name", { exact: true }).fill(`Voyage ${i}`); await page.getByRole("button", { name: "Save voyage", exact: true }).click(); }
  await expect(page.getByRole("button", { name: "Save voyage", exact: true })).toBeDisabled(); await page.getByRole("button", { name: "Remove Voyage 0", exact: true }).click(); await expect(page.getByRole("button", { name: "Save voyage", exact: true })).toBeEnabled();
});

test("phone layouts, enlarged text and no-script waypoints remain readable", async ({ page, browser }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto(path); await ready(page);
  for (const theme of ["dark", "light"]) { await page.evaluate(t => { document.documentElement.dataset.theme = t; document.documentElement.style.fontSize = "20px"; }, theme); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true); }
  await page.screenshot({ path: "../fractal-mobile.png", fullPage: true });
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } }); const staticPage = await context.newPage(); await staticPage.goto("http://127.0.0.1:4173/zh" + path);
  await expect(staticPage.locator('a[href*="?waypoint="]')).toHaveCount(8); await expect(staticPage.locator('a[href="/zh/life/notes/change-the-starting-point"]')).toBeVisible(); await expect(staticPage.locator('a[href="/zh/life/notes/not-yet-escaped"]')).toBeVisible(); expect(await staticPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true); await context.close();
});

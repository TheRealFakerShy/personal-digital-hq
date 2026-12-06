import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "./fixtures";
import { chosenTour, decodeTour, encodeTour, initialTour, tourAnalysis, tourLength, tourPathData, tourPreset, tourProject, type TourSession } from "../../lib/route-weaver";
const path = "/life/route-weaver", stage = (page: Page) => page.getByRole("group", { name: "Tour drawing stage", exact: true });
async function ready(page: Page) { await expect(page.getByRole("button", { name: "Share tour", exact: true })).toBeEnabled(); }
async function state(page: Page) { await page.getByRole("button", { name: "Share tour", exact: true }).click(); return decodeTour(new URL(await page.getByLabel("Tour link", { exact: true }).inputValue()).searchParams.get("tour"))!; }
async function importSession(page: Page, session: TourSession) { const input = page.getByLabel("Tour settings or link", { exact: true }); if (!await input.isVisible()) await page.getByText("Import settings or a link", { exact: true }).click(); await input.fill(encodeTour(session)); await page.getByRole("button", { name: "Import tour", exact: true }).click(); }

test("the real closed SVG, length and exact comparison match the numerical tour", async ({ page }) => {
  const errors: string[] = []; page.on("pageerror", e => errors.push(e.message)); await page.goto(path); await ready(page);
  const a = tourAnalysis(initialTour); await expect(page.getByTestId("tour-current")).toHaveAttribute("d", tourPathData(initialTour.points, a.improved)); await expect(page.getByTestId("tour-length")).toHaveText(tourLength(initialTour.points, a.improved).toFixed(2)); await expect(page.getByTestId("tour-exact")).toHaveText(tourLength(initialTour.points, a.exact!).toFixed(2)); await expect(stage(page).getByRole("button")).toHaveCount(8); expect(errors).toEqual([]);
});
test("a drag is one undoable edit; arrow keys and coordinates move the selected stop", async ({ page }) => {
  await page.goto(path); await ready(page); await stage(page).scrollIntoViewIfNeeded(); const box = (await stage(page).boundingBox())!, [x, y] = tourProject(initialTour.points[0]), start = [box.x + x / 800 * box.width, box.y + y / 560 * box.height];
  await page.mouse.move(start[0], start[1]); await page.mouse.down(); await page.mouse.move(start[0] + box.width * .1, start[1] - box.height * .08, { steps: 6 }); await page.mouse.up(); const changed = await state(page); expect(changed.scene.points[0][0]).toBeGreaterThan(initialTour.points[0][0] + 100); await page.getByRole("button", { name: "Undo tour edit", exact: true }).click(); expect((await state(page)).scene).toEqual(initialTour);
  await stage(page).getByRole("button", { name: "Move stop A", exact: true }).press("Shift+ArrowRight"); expect((await state(page)).scene.points[0][0]).toBe(initialTour.points[0][0] + 25); await page.getByLabel("Stop Y coordinate", { exact: true }).fill("555"); expect((await state(page)).scene.points[0][1]).toBe(555);
});
test("manual order, departures and added or removed stops retain a complete visit permutation", async ({ page }) => {
  await page.goto(path); await ready(page); await page.getByText("Arrange your visiting order", { exact: true }).click(); await page.getByRole("button", { name: "Move B earlier", exact: true }).click(); let s = (await state(page)).scene; expect(s.method).toBe("manual"); expect(s.order.slice(0, 2)).toEqual([1, 0]);
  await page.getByRole("combobox", { name: "Selected stop", exact: true }).selectOption("3"); await page.getByRole("button", { name: "Depart from this stop", exact: true }).click(); expect((await state(page)).scene.order[0]).toBe(3);
  await page.getByRole("button", { name: "Add a stop", exact: true }).click(); expect((await state(page)).scene.points).toHaveLength(9); await page.getByRole("button", { name: "Remove selected stop", exact: true }).click(); s = (await state(page)).scene; expect(s.points).toHaveLength(8); expect(new Set(s.order).size).toBe(8); expect(s.order[0]).toBe(3);
});
test("exchange replay uses genuine intermediate paths; pinning freezes the displayed step", async ({ page }) => {
  await page.goto(path); await ready(page); const a = tourAnalysis(initialTour);
  await page.getByRole("button", { name: "Start of exchanges", exact: true }).click(); await expect(page.getByTestId("tour-current")).toHaveAttribute("d", tourPathData(initialTour.points, a.steps[0].order)); await page.getByRole("button", { name: "Pin displayed tour", exact: true }).click(); let s = await state(page); expect(s.reference?.order).toEqual(a.steps[0].order); expect(s.reference?.method).toBe("manual");
  await page.getByRole("button", { name: "Start of exchanges", exact: true }).click(); await page.getByRole("button", { name: "Next exchange", exact: true }).click(); await expect(page.getByTestId("tour-current")).toHaveAttribute("d", tourPathData(initialTour.points, a.steps[1].order)); const pinned = await page.getByTestId("tour-reference").getAttribute("d"); await page.getByLabel("Stop X coordinate", { exact: true }).fill("400"); expect(await page.getByTestId("tour-reference").getAttribute("d")).toBe(pinned); s = await state(page); expect(s.reference?.points).toEqual(initialTour.points);
  await page.getByRole("button", { name: "Restore pinned tour", exact: true }).click(); expect(chosenTour((await state(page)).scene)).toEqual(a.steps[0].order);
});
test("explicit playback finishes without autoplay, pauses and stops when the document hides", async ({ page }) => {
  await page.goto(path); await ready(page); await expect(page.getByRole("button", { name: "Play exchanges", exact: true })).toBeVisible(); await page.getByRole("button", { name: "Play exchanges", exact: true }).click(); await expect(page.getByTestId("tour-step")).toContainText("Exchange 1 /", { timeout: 3000 }); await page.getByRole("button", { name: "Pause exchanges", exact: true }).click(); const paused = await page.getByTestId("tour-step").textContent(); await page.waitForTimeout(1000); expect(await page.getByTestId("tour-step").textContent()).toBe(paused);
  await page.getByRole("button", { name: "Play exchanges", exact: true }).click(); await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, value: true }); document.dispatchEvent(new Event("visibilitychange")); }); await expect(page.getByRole("button", { name: "Play exchanges", exact: true })).toBeVisible();
});
test("reduced motion retains manual exchange inspection", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); await page.goto(path); await ready(page); await page.getByRole("button", { name: "Play exchanges", exact: true }).click(); await expect(page.getByRole("status").filter({ hasText: "Reduced motion" })).toBeVisible(); await page.getByRole("button", { name: "Start of exchanges", exact: true }).click(); await page.getByRole("button", { name: "Next exchange", exact: true }).click(); await expect(page.getByTestId("tour-step")).toContainText("Exchange 1 /");
});
test("five actual downloads retain visible geometry, all method legs, exchange history and paired settings", async ({ page }) => {
  await page.goto(path); await ready(page); await page.getByRole("button", { name: "Pin displayed tour", exact: true }).click(); const session = await state(page);
  for (const kind of ["PNG", "SVG", "tour CSV", "exchange CSV", "settings JSON"]) {
    const promised = page.waitForEvent("download"); await page.getByRole("button", { name: `Download ${kind}`, exact: true }).click(); const download = await promised, bytes = await readFile((await download.path())!); expect(bytes.length).toBeGreaterThan(20);
    if (kind === "PNG") { expect(bytes.subarray(1, 4).toString()).toBe("PNG"); expect(bytes.readUInt32BE(16)).toBe(1600); expect(bytes.readUInt32BE(20)).toBe(1240); }
    if (kind === "SVG") expect(bytes.toString()).toContain(tourPathData(session.scene.points, chosenTour(session.scene)));
    if (kind === "tour CSV") { expect(bytes.toString()).toContain("reference,manual"); expect(bytes.toString().trim().split(/\r?\n/)).toHaveLength(65); }
    if (kind === "exchange CSV") expect(bytes.toString().trim().split(/\r?\n/)).toHaveLength(tourAnalysis(session.scene).steps.length + 1);
    if (kind === "settings JSON") expect(decodeTour(bytes.toString())).toEqual(session);
  }
});
test("full links cross languages, browser saves persist and malformed imports preserve current work", async ({ page }) => {
  await page.goto(path); await ready(page); await page.getByRole("button", { name: "Pin displayed tour", exact: true }).click(); const session = await state(page);
  await page.getByRole("link", { name: "中文 · keep this tour", exact: true }).click(); await expect(page.getByRole("button", { name: "分享巡回路线", exact: true })).toBeEnabled(); await page.getByRole("button", { name: "分享巡回路线", exact: true }).click(); expect(decodeTour(new URL(await page.getByLabel("巡回路线链接", { exact: true }).inputValue()).searchParams.get("tour"))).toEqual(session);
  await page.getByRole("link", { name: "English · 保留路线", exact: true }).click(); await ready(page); await page.getByText("Four browser versions", { exact: true }).click(); await page.getByLabel("Version name", { exact: true }).fill("A saved tour"); await page.getByRole("button", { name: "Save current version", exact: true }).click(); await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("ronaldoli-tour-workshop-v1") ?? "null")?.shelf?.length)).toBe(1);
  await page.getByText("Import settings or a link", { exact: true }).click(); await page.getByLabel("Tour settings or link", { exact: true }).fill("[1,[],null]"); await page.getByRole("button", { name: "Import tour", exact: true }).click(); await expect(page.getByRole("status").filter({ hasText: "Not imported" })).toBeVisible(); expect(await state(page)).toEqual(session);
  await page.goto(path); await ready(page); expect(await state(page)).toEqual(session); await page.getByText("Four browser versions", { exact: true }).click(); await expect(page.getByText("A saved tour", { exact: true })).toBeVisible();
});
test("eight studies retain exact limits and shared-address visits, with capacity at sixteen", async ({ page }) => {
  await page.goto(path + "?study=6"); await ready(page); await expect(page.getByTestId("tour-exact")).toHaveText("—"); await expect(page.getByRole("button", { name: "Add a stop", exact: true })).toBeDisabled(); expect((await state(page)).scene.points).toHaveLength(16);
  await page.getByRole("combobox", { name: "Eight starting points", exact: true }).selectOption("7"); expect((await state(page)).scene.points[0]).toEqual((await state(page)).scene.points[1]); await expect(stage(page).getByRole("button")).toHaveCount(6);
  await importSession(page, { scene: { ...tourPreset(5), method: "exact" }, reference: null }); await page.getByRole("button", { name: "Add a stop", exact: true }).click(); const s = (await state(page)).scene; expect(s.points).toHaveLength(13); expect(s.method).toBe("improved"); await expect(page.getByTestId("tour-exact")).toHaveText("—");
});
test("both languages and all themes fit narrow widths, while no-script reading and prior studio choices remain", async ({ browser }) => {
  for (const locale of ["en", "zh"]) for (const theme of ["light", "dark"]) {
    const context = await browser.newContext(); await context.addInitScript(t => { localStorage.setItem("ronaldo-theme", t); }, theme); const page = await context.newPage();
    await page.goto((locale === "zh" ? "/zh" : "") + path); await expect(page.getByRole("button", { name: locale === "zh" ? "分享巡回路线" : "Share tour", exact: true })).toBeEnabled(); await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
    for (const width of [320, 390, 768, 1440, 1920]) { await page.setViewportSize({ width, height: 950 }); await page.evaluate(w => { document.documentElement.style.fontSize = w < 400 ? "125%" : "100%"; }, width); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true); }
    await context.close();
  }
  const context = await browser.newContext({ javaScriptEnabled: false }); const page = await context.newPage(); await page.goto("/zh" + path); await expect(page.getByRole("heading", { name: "巡回工坊", exact: true })).toBeVisible(); await expect(page.getByRole("heading", { name: "改不动，与全局最短之间", exact: true })).toBeVisible(); await expect(page.locator('#tour-studies article')).toHaveCount(8); await page.goto("/zh"); await expect(page.locator('#tour-workshop-feature a')).toBeVisible(); await expect(page.locator('details[name="recent-studios"]')).toHaveCount(8); await context.close();
});
test("real phone touch can grab outside a small marker and drag it as one undoable gesture", async ({ browser }) => {
  const context = await browser.newContext({ hasTouch: true, viewport: { width: 390, height: 950 } }), page = await context.newPage(); await page.goto(path); await ready(page); await stage(page).scrollIntoViewIfNeeded();
  const box = (await stage(page).boundingBox())!, [x, y] = tourProject(initialTour.points[6]), touch = { x: box.x + x / 800 * box.width + 14, y: box.y + y / 560 * box.height }, client = await context.newCDPSession(page);
  await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [touch] });
  for (let i = 1; i <= 6; i++) await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: touch.x + i * 3, y: touch.y + i * 2 }] });
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  const changed = await state(page); expect(changed.scene.points[6][0]).toBeGreaterThan(initialTour.points[6][0] + 20); expect(changed.scene.points[6][1]).toBeLessThan(initialTour.points[6][1]); await expect(page.getByRole("combobox", { name: "Selected stop", exact: true })).toHaveValue("6");
  await page.getByRole("button", { name: "Undo tour edit", exact: true }).click(); expect((await state(page)).scene).toEqual(initialTour); await context.close();
});

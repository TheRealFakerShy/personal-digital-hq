import { readFile, writeFile } from "node:fs/promises";
import { expect, test, type Page } from "./fixtures";
import { decodeLinkage, encodeLinkage, initialLinkage, linkageDomain, linkagePreset, linkageProject, linkageView, solveLinkage, type LinkageSession } from "../../lib/linkage-atelier";

const path = "/life/linkage-atelier";
async function ready(page: Page) { await expect(page.getByRole("button", { name: "Share linkage", exact: true })).toBeEnabled(); }
async function state(page: Page) { await page.getByRole("button", { name: "Share linkage", exact: true }).click(); return decodeLinkage(new URL(await page.getByLabel("Linkage link", { exact: true }).inputValue()).searchParams.get("linkage"))!; }
const stage = (page: Page) => page.getByRole("application", { name: "Four-bar drawing stage", exact: true });

test("the actual stage draws a closed mechanism and exposes a small numerical residual", async ({ page }) => {
  const errors: string[] = []; page.on("pageerror", error => errors.push(error.message)); await page.goto(path); await ready(page);
  await expect(page.getByRole("status", { name: "Closure status", exact: true })).toHaveText("The current angle closes the linkage."); expect(Number(await page.getByTestId("linkage-residual").textContent())).toBeLessThan(1e-8);
  const lines = await stage(page).locator("line").evaluateAll(els => els.map(el => ["x1", "y1", "x2", "y2"].map(k => Number(el.getAttribute(k))))), view = linkageView([initialLinkage]), pose = solveLinkage(initialLinkage), B = linkageProject(pose.B!, view); expect(lines).toHaveLength(6); expect(lines[2][2]).toBeCloseTo(B[0], 7); expect(lines[2][3]).toBeCloseTo(B[1], 7); expect(errors).toEqual([]);
});

test("keyboard movement, pinned comparison and geometry edits retain separate versions", async ({ page }) => {
  await page.goto(path); await ready(page); await stage(page).press("ArrowRight"); expect((await state(page)).scene.angle).toBe(46);
  await page.getByRole("button", { name: "Pin current version", exact: true }).click(); const original = await state(page), trace = await stage(page).locator('path[stroke-dasharray="6 5"]').getAttribute("d"); await stage(page).press("ArrowRight"); expect((await state(page)).scene.angle).toBe(47); expect(await stage(page).locator('path[stroke-dasharray="6 5"]').getAttribute("d")).toBe(trace);
  await page.getByLabel("Pen offset v", { exact: true }).fill("-50"); const edited = await state(page); expect(edited.scene.v).toBe(-50); expect(edited.reference).toEqual(original.reference); await page.getByRole("button", { name: "Undo linkage edit", exact: true }).click(); expect((await state(page)).scene.v).toBe(35); await page.getByRole("button", { name: "Redo linkage edit", exact: true }).click(); expect((await state(page)).scene.v).toBe(-50); await page.getByRole("button", { name: "Restore reference", exact: true }).click(); expect((await state(page)).scene).toEqual(original.reference);
});

test("a pointer drag edits one input angle and a single undo restores the whole gesture", async ({ page }) => {
  await page.goto(path); await ready(page); await stage(page).scrollIntoViewIfNeeded(); const box = (await stage(page).boundingBox())!, view = linkageView([initialLinkage]); const screen = (angle: number) => { const rad = angle * Math.PI / 180, p = linkageProject([35 * Math.cos(rad), 35 * Math.sin(rad)], view); return [box.x + p[0] / 800 * box.width, box.y + p[1] / 600 * box.height]; };
  const a = screen(30), b = screen(60); await page.mouse.move(a[0], a[1]); await page.mouse.down(); await page.mouse.move(b[0], b[1], { steps: 6 }); await page.mouse.up(); expect((await state(page)).scene.angle).toBeCloseTo(60, 1); await page.getByRole("button", { name: "Undo linkage edit", exact: true }).click(); expect((await state(page)).scene.angle).toBe(45);
});

test("impossible and coincident studies keep missing joints explicit and offer a reachable recovery", async ({ page }) => {
  await page.goto(path + "?study=6"); await ready(page); await expect(page.getByRole("status", { name: "Closure status", exact: true })).toContainText("cannot close"); await expect(page.getByRole("button", { name: "Play linkage", exact: true })).toBeDisabled(); await expect(page.getByRole("button", { name: "Download motion SVG", exact: true })).toBeDisabled(); await expect(stage(page).getByText("B", { exact: true })).toHaveCount(0); await expect(page.getByTestId("linkage-domain")).toContainText("no closing angle");
  await page.getByLabel("Eight studies", { exact: true }).selectOption("7"); await expect(page.getByRole("status", { name: "Closure status", exact: true })).toContainText("not uniquely determined"); await expect(stage(page).getByText("B", { exact: true })).toHaveCount(0); await page.getByRole("button", { name: "Move to reachable position", exact: true }).click(); await expect(page.getByRole("status", { name: "Closure status", exact: true })).toHaveText("The current angle closes the linkage."); await expect(stage(page).getByText("B", { exact: true })).toBeVisible();
});

test("playback remains in a connected arc, pauses cleanly and stops when the document hides", async ({ page }) => {
  await page.goto(path + "?study=2"); await ready(page); const range = linkageDomain(linkagePreset(2)).bands[0]; await page.getByRole("button", { name: "Play linkage", exact: true }).click(); await expect.poll(async () => (await state(page)).scene.angle).not.toBe(65);
  for (let i = 0; i < 4; i++) { const s = (await state(page)).scene; expect(s.angle).toBeGreaterThan(range[0]); expect(s.angle).toBeLessThan(range[1]); expect(solveLinkage(s).status).toBe("closed"); }
  await page.getByRole("button", { name: "Pause linkage", exact: true }).click(); const paused = (await state(page)).scene.angle; await page.waitForTimeout(200); expect((await state(page)).scene.angle).toBe(paused); await page.getByRole("button", { name: "Play linkage", exact: true }).click(); await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); }); await expect(page.getByRole("button", { name: "Play linkage", exact: true })).toBeVisible();
});

test("reduced motion keeps manual stepping and exact angle editing usable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" }); await page.goto(path); await ready(page); await page.getByRole("button", { name: "Play linkage", exact: true }).click(); await expect(page.getByRole("status", { name: "Linkage messages", exact: true })).toContainText("Reduced motion"); await page.getByRole("button", { name: "Next degree", exact: true }).click(); expect((await state(page)).scene.angle).toBe(46);
  await page.getByText("Exact angle, position records and restoration", { exact: true }).click(); await page.getByLabel("Exact input angle (degrees)", { exact: true }).fill("62.123456"); await page.getByRole("button", { name: "Apply exact angle", exact: true }).click(); expect((await state(page)).scene.angle).toBe(62.123456); await page.getByLabel("Exact input angle (degrees)", { exact: true }).fill("360"); await page.getByRole("button", { name: "Apply exact angle", exact: true }).click(); await expect(page.getByRole("status", { name: "Linkage messages", exact: true })).toContainText("360 exclusive"); expect((await state(page)).scene.angle).toBe(62.123456);
});

test("six exports contain real static/moving geometry, CAD coordinates and both sampled variants", async ({ page }) => {
  await page.goto(path); await ready(page); await page.getByRole("button", { name: "Pin current version", exact: true }).click(); const s = await state(page);
  for (const [label, kind] of [["Download drawing PNG", "png"], ["Download still SVG", "svg"], ["Download motion SVG", "motion"], ["Export CAD DXF", "dxf"], ["Export positions CSV", "csv"], ["Export settings JSON", "json"]]) { const event = page.waitForEvent("download"); await page.getByRole("button", { name: label, exact: true }).click(); const bytes = await readFile((await (await event).path())!);
    if (kind === "png") { expect([...bytes.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]); expect(bytes.readUInt32BE(16)).toBe(1600); expect(bytes.readUInt32BE(20)).toBe(1440); }
    if (kind === "svg") { expect(bytes.toString()).toContain('viewBox="0 0 800 720"'); expect(bytes.toString()).not.toContain("<set"); expect(bytes.toString()).toContain('stroke-dasharray="6 5"'); }
    if (kind === "motion") { expect((bytes.toString().match(/<set /g) ?? []).length).toBe(97); expect(bytes.toString()).toContain('dur="indefinite"'); }
    if (kind === "dxf") { expect(bytes.toString()).toContain("AC1015"); expect(bytes.toString()).toContain("LWPOLYLINE"); expect(bytes.toString().trim().endsWith("EOF")).toBe(true); await writeFile("../linkage-downloaded.dxf", bytes); }
    if (kind === "csv") { const rows = bytes.toString().trim().split("\n"); expect(rows.length).toBeGreaterThan(1440); expect(rows.some(row => row.startsWith("reference,"))).toBe(true); }
    if (kind === "json") expect(decodeLinkage(JSON.parse(bytes.toString()).linkage)).toEqual(s);
  }
});

test("sharing preserves a pinned version and precise input angle across languages and reload", async ({ page, context }) => {
  const session: LinkageSession = { scene: { ...initialLinkage, angle: 73.2, v: -20 }, reference: linkagePreset(1) }; await page.goto(path + "?linkage=" + encodeURIComponent(encodeLinkage(session))); await ready(page); expect(await state(page)).toEqual(session); const url = new URL(await page.getByLabel("Linkage link", { exact: true }).inputValue()); url.pathname = "/zh" + path; const other = await context.newPage(); await other.goto(url.href); await expect(other.getByRole("button", { name: "分享这套机构", exact: true })).toBeEnabled(); await expect(other.getByLabel("输入角", { exact: true })).toHaveValue("73.2"); await other.reload(); await expect(other.getByRole("button", { name: "分享这套机构", exact: true })).toBeEnabled(); await expect(other.getByLabel("输入角", { exact: true })).toHaveValue("73.2"); await page.reload(); await ready(page); expect(await state(page)).toEqual(session);
});

test("eight explored studies, six saved versions and bounded imports retain current work", async ({ page }) => {
  await page.goto(path); await ready(page); for (let i = 0; i < 8; i++) await page.getByLabel("Eight studies", { exact: true }).selectOption(String(i)); await expect(page.locator("#linkage-console").getByText("STUDIES EXPLORED 8 / 8", { exact: true })).toBeVisible();
  for (let i = 0; i < 6; i++) { await page.getByLabel("Version name", { exact: true }).fill(`Version ${i}`); await page.getByRole("button", { name: "Save linkage", exact: true }).click(); } await expect(page.getByRole("button", { name: "Save linkage", exact: true })).toBeDisabled(); const saved = await state(page); await page.getByLabel("Eight studies", { exact: true }).selectOption("0"); await expect.poll(async () => (await state(page)).scene.g).toBe(100); await page.reload(); await ready(page); await page.getByRole("button", { name: "Version 0", exact: true }).click(); expect(await state(page)).toEqual(saved); await page.getByRole("button", { name: "Remove Version 0", exact: true }).click(); await expect(page.getByRole("button", { name: "Save linkage", exact: true })).toBeEnabled();
  await page.getByText("Exact angle, position records and restoration", { exact: true }).click(); await page.getByLabel("Linkage code or settings JSON", { exact: true }).fill('{"version":2,"linkage":"invalid"}'); await page.getByRole("button", { name: "Restore linkage", exact: true }).click(); await expect(page.getByRole("status", { name: "Linkage messages", exact: true })).toContainText("could not be read"); expect(await state(page)).toEqual(saved);
});

test("eight geometries fit both languages and five widths with enlarged phone text", async ({ page }) => {
  const errors: string[] = []; page.on("pageerror", error => errors.push(error.message)); for (const locale of ["", "/zh"]) { await page.goto(locale + path); await expect(page.getByRole("button", { name: locale ? "分享这套机构" : "Share linkage", exact: true })).toBeEnabled(); for (const width of [320, 390, 768, 1440, 1920]) { await page.setViewportSize({ width, height: 900 }); await page.evaluate(() => { document.documentElement.style.fontSize = innerWidth < 500 ? "125%" : "100%"; }); for (let i = 0; i < 8; i++) { await page.getByLabel(locale ? "八组机构" : "Eight studies", { exact: true }).selectOption(String(i)); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true); } } } expect(errors).toEqual([]);
});

test("native eight-studio entrances and no-script study/essay reading stay available", async ({ page, browser }) => {
  for (const route of ["/", "/zh", "/explore", "/zh/explore", "/life", "/zh/life", "/gaming", "/zh/gaming"]) { await page.goto(route); await expect(page.locator("#linkage-atelier-feature a")).toHaveAttribute("href", (route.startsWith("/zh") ? "/zh" : "") + path + "#linkage-console"); }
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 900 } }); const other = await context.newPage(); await other.goto("http://127.0.0.1:4173/zh" + path); await expect(other.locator("#linkage-studies article")).toHaveCount(8); await expect(other.getByLabel("八组机构", { exact: true })).toBeDisabled(); await expect(other.locator('a[href="/zh/life/notes/keep-the-lengths"]')).toBeVisible(); await expect(other.locator('a[href="/zh/life/notes/the-gap-in-the-path"]')).toBeVisible(); await other.goto("http://127.0.0.1:4173/zh"); const choices = other.locator('details[name="recent-studios"]'); await expect(choices).toHaveCount(8); await choices.filter({ has: other.locator("#rhythm-loom-feature") }).locator("summary").click(); await expect(other.locator("#rhythm-loom-feature a")).toBeVisible(); await context.close();
});

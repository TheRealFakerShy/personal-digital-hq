import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "./fixtures";
import { decodeRhythm, encodeRhythm, rhythmEvents, rhythmPreset } from "../../lib/rhythm-loom";

const path = "/life/rhythm-loom";
async function ready(page: Page) { await expect(page.getByRole("button", { name: "Share rhythm", exact: true })).toBeEnabled(); }
async function state(page: Page) { await page.getByRole("button", { name: "Share rhythm", exact: true }).click(); return decodeRhythm(new URL(await page.getByLabel("Rhythm link", { exact: true }).inputValue()).searchParams.get("rhythm"))!; }
function thread(page: Page, index: number) { return page.getByRole("region", { name: `Thread ${index + 1}`, exact: true }); }
async function audioProbe(page: Page) {
  await page.addInitScript(() => {
    const Native = window.AudioContext, metrics = { contexts: 0, starts: [] as { offset: number; length: number; rate: number }[], stops: 0, closed: 0 }; Object.assign(window, { rhythmAudioQA: metrics });
    class Tracked extends Native {
      constructor(options?: AudioContextOptions) { super(options); metrics.contexts++; }
      createBufferSource() { const node = super.createBufferSource(), start = node.start.bind(node), stop = node.stop.bind(node); node.start = (when = 0, offset = 0, duration?: number) => { metrics.starts.push({ offset, length: node.buffer!.length, rate: node.buffer!.sampleRate }); if (duration === undefined) start(when, offset); else start(when, offset, duration); }; node.stop = (when = 0) => { metrics.stops++; stop(when); }; return node; }
      close() { metrics.closed++; return super.close(); }
    }
    window.AudioContext = Tracked;
  });
}

test("audio starts only on request, follows the cursor and records a completely heard window", async ({ page }) => {
  await audioProbe(page); const scene = { ...rhythmPreset(2), window: 16 }; await page.goto(path + "?rhythm=" + encodeURIComponent(encodeRhythm(scene))); await ready(page);
  expect(await page.evaluate(() => (window as unknown as { rhythmAudioQA: { contexts: number } }).rhythmAudioQA.contexts)).toBe(0);
  await page.getByRole("button", { name: "Play this window", exact: true }).click(); await expect(page.getByRole("button", { name: "Stop listening", exact: true })).toBeVisible();
  await expect.poll(async () => (await state(page)).frame).toBeGreaterThan(0); await expect(page.getByRole("button", { name: "Play this window", exact: true })).toBeVisible({ timeout: 8000 });
  const data = await page.evaluate(() => (window as unknown as { rhythmAudioQA: { starts: { offset: number; length: number; rate: number }[] } }).rhythmAudioQA); expect(data.starts).toHaveLength(1); expect(data.starts[0].offset).toBe(0); expect(data.starts[0].rate).toBe(22050); expect(data.starts[0].length).toBe(Math.ceil((4 + .32) * 22050));
  await expect(page.getByTestId("rhythm-frame")).toHaveText("16 / 16"); await expect(page.locator("#rhythm-console").getByText("FULL WINDOWS HEARD 1 / 6", { exact: true })).toBeVisible(); await page.reload(); await ready(page); await expect(page.locator("#rhythm-console").getByText("FULL WINDOWS HEARD 1 / 6", { exact: true })).toBeVisible();
});

test("keyboard pulses, accents, rotation, inverse edits and history keep the three loops valid", async ({ page }) => {
  await page.goto(path); await ready(page); const first = thread(page, 0), steps = first.locator("[data-step]");
  await steps.nth(0).focus(); await steps.nth(0).press("ArrowUp"); await expect(steps.nth(2)).toBeFocused(); await steps.nth(2).press("Enter"); expect((await state(page)).tracks[0].mask).toBe(5);
  await page.getByRole("button", { name: "Accent", exact: true }).click(); await steps.nth(1).click(); expect((await state(page)).tracks[0].accents).toBe(3);
  await page.getByRole("button", { name: "Rotate thread 1 right", exact: true }).click(); const rotated = (await state(page)).tracks[0]; expect(rotated.mask).toBe(7); expect(rotated.accents).toBe(6);
  await page.getByRole("button", { name: "Undo score edit", exact: true }).click(); expect((await state(page)).tracks[0].accents).toBe(3); await page.getByRole("button", { name: "Redo score edit", exact: true }).click(); expect((await state(page)).tracks[0]).toEqual(rotated);
  await first.getByRole("button", { name: "Invert hits", exact: true }).click(); expect((await state(page)).tracks[0].mask).toBe(0); await page.getByLabel("Thread 1 steps", { exact: true }).selectOption("16"); await page.getByLabel("Thread 1 hits", { exact: true }).selectOption("5"); await expect(first.locator('[data-hit="true"]')).toHaveCount(5);
});

test("changing the score or hiding the tab stops the audio, and navigation closes its context", async ({ page }) => {
  await audioProbe(page); await page.goto(path); await ready(page); await page.getByRole("button", { name: "Play this window", exact: true }).click();
  await page.getByLabel("Swing", { exact: true }).fill("25"); await expect(page.getByRole("button", { name: "Play this window", exact: true })).toBeVisible(); expect((await state(page)).frame).toBe(0);
  await page.getByRole("button", { name: "Play this window", exact: true }).click(); await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); }); await expect(page.getByRole("button", { name: "Play this window", exact: true })).toBeVisible();
  await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => false }); }); await page.getByRole("link", { name: "Ronaldo Li, home", exact: true }).click(); await expect.poll(() => page.evaluate(() => (window as unknown as { rhythmAudioQA: { closed: number } }).rhythmAudioQA.closed)).toBe(1);
});

test("unsupported browser audio leaves editing and downloadable audio usable", async ({ page }) => {
  await page.addInitScript(() => { window.AudioContext = class { constructor() { throw new Error("Audio unavailable for QA"); } } as unknown as typeof AudioContext; }); await page.goto(path); await ready(page); await page.getByRole("button", { name: "Play this window", exact: true }).click(); await expect(page.getByRole("status", { name: "Rhythm messages", exact: true })).toContainText("Browser audio could not start");
  await thread(page, 0).locator('[data-step="1"]').click(); expect((await state(page)).tracks[0].mask).toBe(3); const download = page.waitForEvent("download"); await page.getByRole("button", { name: "Download WAV", exact: true }).click(); expect((await download).suggestedFilename()).toBe("rhythm-window.wav");
});

test("window selection, swing and silent threads update the actual timing record", async ({ page }) => {
  await page.goto(path + "?study=4"); await ready(page); await page.getByLabel("Window ticks", { exact: true }).selectOption("16"); await page.getByText("Inspect onset records and restore a score", { exact: true }).click(); const s = await state(page), expected = rhythmEvents(s); await expect(page.locator("#rhythm-console tbody tr")).toHaveCount(expected.length); expect(s.swing).toBe(30);
  await thread(page, 0).getByRole("button", { name: "Mute", exact: true }).click(); expect((await state(page)).tracks[0].muted).toBe(true); await page.getByLabel("Master volume", { exact: true }).fill("0"); await expect(page.locator("#rhythm-console").getByText("No active thread", { exact: true })).toBeVisible();
  const rows = await page.locator("#rhythm-console tbody tr").allTextContents(); expect(rows.length).toBeGreaterThan(0); expect(await page.locator("#rhythm-console tbody tr td:last-child").allTextContents()).toEqual(Array(rows.length).fill("0"));
});

test("WAV, MIDI, PNG, SVG, CSV and JSON downloads contain actual audio and score data", async ({ page }) => {
  const s = { ...rhythmPreset(4), window: 16 }; await page.goto(path + "?rhythm=" + encodeURIComponent(encodeRhythm(s))); await ready(page);
  for (const [label, kind] of [["Download WAV", "wav"], ["Download MIDI", "mid"], ["Download score PNG", "png"], ["Download score SVG", "svg"], ["Export onsets CSV", "csv"], ["Export settings JSON", "json"]]) {
    const event = page.waitForEvent("download"); await page.getByRole("button", { name: label, exact: true }).click(); const bytes = await readFile((await (await event).path())!);
    if (kind === "wav") { expect(bytes.subarray(0, 4).toString()).toBe("RIFF"); expect(bytes.readUInt32LE(24)).toBe(22050); expect(bytes.readUInt32LE(40)).toBe(Math.ceil((16 * 30 / 90 + .32) * 22050) * 2); expect(bytes.some((v, i) => i > 44 && v !== 0)).toBe(true); }
    if (kind === "mid") { expect(bytes.subarray(0, 4).toString()).toBe("MThd"); expect(bytes.readUInt16BE(8)).toBe(1); expect(bytes.readUInt16BE(10)).toBe(4); expect(bytes.readUInt16BE(12)).toBe(480); }
    if (kind === "png") { expect([...bytes.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]); expect(bytes.readUInt32BE(16)).toBe(1120); expect(bytes.readUInt32BE(20)).toBe(1560); }
    if (kind === "svg") { expect(bytes.toString()).toContain('viewBox="0 0 560 780"'); expect(bytes.toString()).toContain("30% SWING"); }
    if (kind === "csv") expect(bytes.toString().trim().split("\n")).toHaveLength(rhythmEvents(s).length + 1);
    if (kind === "json") expect(decodeRhythm(JSON.parse(bytes.toString()).rhythm)).toEqual(s);
  }
});

test("complete shared scores and listening positions survive language switching and reload", async ({ page, context }) => {
  await page.goto(path + "?study=2"); await ready(page); await page.getByLabel("Listening position", { exact: true }).fill("7"); const scene = await state(page), url = new URL(await page.getByLabel("Rhythm link", { exact: true }).inputValue()); url.pathname = "/zh" + path;
  const other = await context.newPage(); await other.goto(url.href); await expect(other.getByRole("button", { name: "分享这段节奏", exact: true })).toBeEnabled(); await expect(other.getByLabel("试听位置", { exact: true })).toHaveValue("7"); await other.reload(); await expect(other.getByLabel("试听位置", { exact: true })).toHaveValue("7");
  await page.reload(); await ready(page); expect(await state(page)).toEqual(scene);
});

test("saved versions, six-score capacity and strict import validation keep existing work", async ({ page }) => {
  await page.goto(path + "?study=2"); await ready(page); await page.getByLabel("Score name", { exact: true }).fill("Three five seven"); await page.getByRole("button", { name: "Save score", exact: true }).click(); const saved = await state(page);
  await page.getByLabel("Six studies", { exact: true }).selectOption("4"); await expect.poll(async () => (await state(page)).bpm).toBe(90); await page.reload(); await ready(page); await page.getByRole("button", { name: "Three five seven", exact: true }).click(); expect(await state(page)).toEqual(saved);
  await page.getByText("Inspect onset records and restore a score", { exact: true }).click(); await page.getByLabel("Rhythm code or settings JSON", { exact: true }).fill('{"version":2,"rhythm":"invalid"}'); await page.getByRole("button", { name: "Restore score", exact: true }).click(); await expect(page.getByRole("status", { name: "Rhythm messages", exact: true })).toContainText("could not be read"); expect(await state(page)).toEqual(saved);
  for (let i = 0; i < 5; i++) { await page.getByLabel("Score name", { exact: true }).fill(`Score ${i}`); await page.getByRole("button", { name: "Save score", exact: true }).click(); } await expect(page.getByRole("button", { name: "Save score", exact: true })).toBeDisabled(); await page.getByRole("button", { name: "Remove Score 0", exact: true }).click(); await expect(page.getByRole("button", { name: "Save score", exact: true })).toBeEnabled();
});

test("all studies and palettes fit both languages from narrow phones to desktop", async ({ page }) => {
  const errors: string[] = []; page.on("pageerror", e => errors.push(e.message));
  for (const locale of ["", "/zh"]) { await page.goto(locale + path); await expect(page.getByRole("button", { name: locale ? "分享这段节奏" : "Share rhythm", exact: true })).toBeEnabled(); for (const width of [320, 390, 768, 1440, 1920]) { await page.setViewportSize({ width, height: 900 }); await page.evaluate(() => { document.documentElement.style.fontSize = innerWidth < 500 ? "125%" : "100%"; }); for (let i = 0; i < 6; i++) { await page.getByLabel(locale ? "六段节奏" : "Six studies", { exact: true }).selectOption(String(i)); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true); } } }
  expect(errors).toEqual([]);
});

test("no-script reading and seven native recent-studio entrances preserve the whole collection", async ({ page, browser }) => {
  for (const route of ["/", "/zh", "/explore", "/zh/explore", "/life", "/zh/life", "/gaming", "/zh/gaming"]) { await page.goto(route); await expect(page.locator("#rhythm-loom-feature a")).toHaveAttribute("href", (route.startsWith("/zh") ? "/zh" : "") + path + "#rhythm-console"); }
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 900 } }); const other = await context.newPage(); await other.goto("http://127.0.0.1:4173/zh" + path); await expect(other.locator("#rhythm-studies article")).toHaveCount(6); await expect(other.getByLabel("六段节奏", { exact: true })).toBeDisabled(); await expect(other.locator('a[href="/zh/life/notes/leave-a-little-silence"]')).toBeVisible(); await expect(other.locator('a[href="/zh/life/notes/when-loops-meet"]')).toBeVisible();
  await other.goto("http://127.0.0.1:4173/zh"); const choices = other.locator('details[name="recent-studios"]'); await expect(choices).toHaveCount(8); await choices.filter({has:other.locator("#fractal-voyage-feature")}).locator("summary").click(); await expect(other.locator("#fractal-voyage-feature a")).toBeVisible(); await context.close();
});

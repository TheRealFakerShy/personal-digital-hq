import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures";
import { decodePhoton, encodePhoton, photonChapters, photonStart, type PhotonBoard } from "../../lib/photon-relay";

const path = "/gaming/photon-relay";
async function ready(page: import("@playwright/test").Page) { await expect(page.getByRole("button", { name: "Share replay", exact: true })).toBeEnabled(); }
async function rotate(page: import("@playwright/test").Page, piece: number) { await page.locator(`#photon-console [data-piece="${piece}"]`).click(); }
async function shared(page: import("@playwright/test").Page, replay = true) {
  await page.getByRole("button", { name: replay ? "Share replay" : "Share challenge", exact: true }).click();
  const url = await page.getByLabel("Relay link", { exact: true }).inputValue(); return { url, session: decodePhoton(new URL(url).searchParams.get("relay"))! };
}

test("a keyboard solution records a clean best, survives reload and advances to the next room", async ({ page }) => {
  await page.goto(path + "?level=0"); await ready(page);
  await page.locator('[data-piece="0"]').press("Enter");
  await expect(page.getByTestId("photon-targets")).toHaveText("1 / 1 targets lit"); await expect(page.getByRole("heading", { name: "The relay is complete.", exact: true })).toBeVisible();
  await expect(page.locator("#photon-console").getByText("UNASSISTED 1 / 8", { exact: true })).toBeVisible();
  await expect.poll(() => decodePhoton(new URL(page.url()).searchParams.get("relay"))?.frame).toBe(1); await page.reload(); await ready(page);
  await expect(page.getByTestId("photon-targets")).toHaveText("1 / 1 targets lit");
  await page.getByRole("button", { name: "Next puzzle", exact: true }).click(); await expect(page.getByLabel("Eight puzzles", { exact: true })).toHaveValue("1");
  await rotate(page, 0); await rotate(page, 1); await expect(page.getByTestId("photon-targets")).toHaveText("1 / 1 targets lit");
  await page.getByRole("button", { name: "Undo turn", exact: true }).click(); await expect(page.getByTestId("photon-targets")).toHaveText("0 / 1 targets lit");
  await rotate(page, 0); const replay = await shared(page); expect(replay.session.turns).toBe("00"); expect(replay.session.frame).toBe(2);
});

test("all eight authored rooms can be completed with their independent minimum fixtures", async ({ page }) => {
  const solutions = [[0], [0, 1], [0, 1, 2, 3], [0], [0, 1], [1], [0, 1, 2, 3], [0, 1, 2, 3, 4]];
  await page.goto(path); await ready(page);
  for (let i = 0; i < solutions.length; i++) {
    await page.getByLabel("Eight puzzles", { exact: true }).selectOption(String(i));
    for (const index of solutions[i]) await rotate(page, index);
    const targets = photonChapters[i].board.targets.length; await expect(page.getByTestId("photon-targets")).toHaveText(`${targets} / ${targets} targets lit`);
    await expect(page.getByTestId("photon-step")).toHaveText(`${solutions[i].length} ${solutions[i].length === 1 ? "turn" : "turns"}`);
  }
  await expect(page.locator("#photon-console").getByText("UNASSISTED 8 / 8", { exact: true })).toBeVisible();
});

test("loop-aware hints solve a shortest continuation and keep the run marked guided", async ({ page }) => {
  await page.goto(path + "?level=5"); await ready(page); await expect(page.getByText("A beam enters a loop.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Hint next turn", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "shortest continuation needs 1 turn" })).toBeVisible();
  await page.getByRole("button", { name: "Apply hint 2", exact: true }).click(); await expect(page.getByTestId("photon-targets")).toHaveText("2 / 2 targets lit");
  await expect(page.locator("#photon-console").getByText("UNASSISTED 0 / 8", { exact: true })).toBeVisible(); expect((await shared(page)).session.helped).toBe(true);
  await page.getByLabel("Eight puzzles", { exact: true }).selectOption("1"); await expect(page.getByRole("status", { name: "Relay messages", exact: true })).toHaveText("");
});

test("the layout editor detects incomplete and unsolvable drafts, supports undo and makes a real challenge", async ({ page }) => {
  await page.goto(path + "?level=0"); await ready(page); await page.getByRole("button", { name: "Edit layout", exact: true }).click();
  await page.getByLabel("Layout tool", { exact: true }).selectOption("erase"); await page.locator('[data-cell="11"]').click();
  await expect(page.getByText("Add at least one source and one target.", { exact: true })).toBeVisible(); await expect(page.getByRole("button", { name: "Share challenge", exact: true })).toBeDisabled();
  await page.getByLabel("Layout tool", { exact: true }).selectOption("target"); await page.locator('[data-cell="31"]').click();
  await expect(page.getByText("This layout has no winning arrangement. Keep editing or export the draft.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Undo layout edit", exact: true }).click(); await expect(page.getByText("Add at least one source and one target.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Redo layout edit", exact: true }).click(); await page.getByLabel("Layout tool", { exact: true }).selectOption("erase"); await page.locator('[data-cell="31"]').click();
  await page.getByLabel("Layout tool", { exact: true }).selectOption("target"); await page.locator('[data-cell="3"]').click();
  await expect(page.getByRole("button", { name: "Share challenge", exact: true })).toBeEnabled();
  await page.getByRole("button", { name: "Return to puzzle", exact: true }).click(); await rotate(page, 0); await expect(page.getByTestId("photon-targets")).toHaveText("1 / 1 targets lit");
  expect((await shared(page, false)).session.turns).toBe("");
});

test("challenge and replay links preserve their different starting points across languages and refresh", async ({ page, context }) => {
  await page.goto(path + "?level=2"); await ready(page); await rotate(page, 0); await rotate(page, 1); await page.getByRole("button", { name: "Previous frame", exact: true }).click();
  const replay = await shared(page); expect(replay.session.turns).toBe("01"); expect(replay.session.frame).toBe(1);
  const challenge = await shared(page, false); expect(challenge.session.turns).toBe(""); expect(challenge.session.frame).toBe(0);
  const other = await context.newPage(); const url = new URL(replay.url); url.pathname = "/zh" + path; await other.goto(url.href);
  await expect(other.getByTestId("photon-step")).toHaveText("1 次转动"); await other.getByRole("button", { name: "前进一步", exact: true }).click();
  await other.locator('[data-piece="2"]').click(); await expect.poll(() => decodePhoton(new URL(other.url()).searchParams.get("relay"))?.frame).toBe(3); await other.reload();
  await expect(other.getByTestId("photon-step")).toHaveText("3 次转动");
});

test("saved replays survive reload and all four exports contain genuine board and turn data", async ({ page }) => {
  await page.goto(path + "?level=1"); await ready(page); await rotate(page, 0); await rotate(page, 1);
  await page.getByLabel("Saved name", { exact: true }).fill("Two corners replay"); await page.getByRole("button", { name: "Save relay", exact: true }).click();
  await page.getByLabel("Eight puzzles", { exact: true }).selectOption("4"); await expect.poll(() => decodePhoton(new URL(page.url()).searchParams.get("relay"))?.board.sources.length).toBe(2); await page.reload(); await ready(page);
  await page.getByRole("button", { name: "Two corners replay", exact: true }).click(); await expect(page.getByTestId("photon-step")).toHaveText("2 turns");
  for (const [label, kind] of [["Download board PNG", "png"], ["Download board SVG", "svg"], ["Export turns CSV", "csv"], ["Export settings JSON", "json"]]) {
    const event = page.waitForEvent("download"); await page.getByRole("button", { name: label, exact: true }).click(); const bytes = await readFile((await (await event).path())!);
    if (kind === "png") { expect([...bytes.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]); expect(bytes.readUInt32BE(16)).toBe(1280); expect(bytes.readUInt32BE(20)).toBe(1600); }
    if (kind === "svg") { expect(bytes.toString()).toContain("<svg"); expect(bytes.toString()).toContain("1 / 1 TARGETS"); }
    if (kind === "csv") { const rows = bytes.toString().trim().split("\n"); expect(rows).toHaveLength(4); expect(rows.at(-1)?.split(",")[6]).toBe("1"); }
    if (kind === "json") { const data = JSON.parse(bytes.toString()); expect(data.version).toBe(1); expect(decodePhoton(data.relay)?.turns).toBe("01"); }
  }
});

test("daily and seeded rooms, bounded imports and local shelf capacity keep a usable puzzle", async ({ page }) => {
  await page.goto(path); await ready(page); await page.getByRole("button", { name: "Daily challenge (UTC)", exact: true }).click(); const daily = (await shared(page, false)).session.board;
  await page.getByRole("button", { name: "Daily challenge (UTC)", exact: true }).click(); expect((await shared(page, false)).session.board).toEqual(daily);
  await page.getByText("Generate a seeded challenge or restore a relay", { exact: true }).click();
  await page.getByLabel("Challenge seed", { exact: true }).fill("HELLO"); await page.getByRole("button", { name: "Generate challenge", exact: true }).click(); await expect(page.getByRole("status").filter({ hasText: "lowercase" })).toBeVisible();
  await page.getByLabel("Challenge seed", { exact: true }).fill("a-new-room"); await page.getByRole("button", { name: "Generate challenge", exact: true }).click(); const seeded = (await shared(page, false)).session.board;
  await page.getByLabel("Relay code or settings JSON", { exact: true }).fill('{"version":2,"relay":"invalid"}'); await page.getByRole("button", { name: "Restore relay", exact: true }).click(); await expect(page.getByRole("status").filter({ hasText: "could not be read" })).toBeVisible(); expect((await shared(page, false)).session.board).toEqual(seeded);
  for (let i = 0; i < 6; i++) { await page.getByLabel("Saved name", { exact: true }).fill(`Relay ${i}`); await page.getByRole("button", { name: "Save relay", exact: true }).click(); }
  await expect(page.getByRole("button", { name: "Save relay", exact: true })).toBeDisabled(); await page.getByRole("button", { name: "Remove Relay 0", exact: true }).click(); await expect(page.getByRole("button", { name: "Save relay", exact: true })).toBeEnabled();
  const board: PhotonBoard = { pieces: Array.from({ length: 10 }, (_, i) => ({ at: i + 8, split: false })), walls: [], sources: [{ at: 0, dir: 1 }], targets: [7], initial: 0 };
  await page.getByLabel("Relay code or settings JSON", { exact: true }).fill(encodePhoton(photonStart(board))); await page.getByRole("button", { name: "Restore relay", exact: true }).click(); await page.getByRole("button", { name: "Edit layout", exact: true }).click(); await page.locator('[data-cell="40"]').click();
  await expect(page.getByRole("status").filter({ hasText: "Layout limits" })).toBeVisible();
});

test("the compact native fullscreen board and its hint controls fit a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto(path + "?level=1"); await ready(page);
  await page.getByRole("button", { name: "Expand board", exact: true }).click(); await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(true);
  const board = await page.getByRole("group", { name: "Photon board", exact: true }).boundingBox(); expect(board!.y).toBeGreaterThanOrEqual(0); expect(board!.y + board!.height).toBeLessThanOrEqual(844);
  await page.getByRole("button", { name: "Hint next turn", exact: true }).click(); await page.getByRole("button", { name: "Apply hint 1", exact: true }).click(); await rotate(page, 1); await expect(page.getByTestId("photon-targets")).toHaveText("1 / 1 targets lit");
  await page.getByRole("button", { name: "Exit fullscreen", exact: true }).click(); await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(false);
});

test("all rooms fit both languages and five widths, and reduced motion keeps manual replay usable", async ({ page }) => {
  const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
  for (const prefix of ["", "/zh"]) {
    await page.goto(prefix + path);
    for (const width of [320, 390, 768, 1440, 1920]) {
      await page.setViewportSize({ width, height: 950 }); await page.emulateMedia({ colorScheme: width % 3 ? "light" : "dark", reducedMotion: "reduce" }); await page.evaluate(size => { document.documentElement.style.fontSize = size; }, width < 400 ? "125%" : "100%");
      for (let i = 0; i < 8; i++) { await page.getByLabel(prefix ? "八道关卡" : "Eight puzzles", { exact: true }).selectOption(String(i)); await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width); }
      await page.getByRole("button", { name: prefix ? "编辑布局" : "Edit layout", exact: true }).click(); await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width); await page.getByRole("button", { name: prefix ? "返回解谜" : "Return to puzzle", exact: true }).click();
    }
  }
  await page.goto(path + "?level=1"); await ready(page); await rotate(page, 0); await rotate(page, 1); await page.getByRole("button", { name: "Replay turns", exact: true }).click(); await expect(page.getByRole("status").filter({ hasText: "Reduced motion" })).toBeVisible();
  await page.emulateMedia({ reducedMotion: "no-preference" }); await page.getByRole("button", { name: "Replay turns", exact: true }).click(); await expect(page.getByTestId("photon-step")).toHaveText("2 turns"); await expect(page.getByRole("button", { name: "Replay turns", exact: true })).toHaveAttribute("aria-pressed", "false");
  expect(errors).toEqual([]);
});

test("all entrances and the complete puzzle book work with JavaScript disabled", async ({ page, browser }) => {
  for (const route of ["/", "/zh", "/explore", "/zh/explore", "/gaming", "/zh/gaming", "/life", "/zh/life"]) { await page.goto(route); await expect(page.locator("#photon-relay-feature a")).toHaveAttribute("href", (route.startsWith("/zh") ? "/zh" : "") + path + "#photon-console"); }
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const other = await context.newPage(); await other.goto("http://127.0.0.1:4173/zh" + path); await expect(other.getByRole("heading", { name: "光子接力", exact: true })).toBeVisible(); await expect(other.getByLabel("八道关卡", { exact: true })).toBeDisabled(); await expect(other.locator("#photon-chapters article")).toHaveCount(8);
    await expect(other.getByRole("link", { name: "八道关卡与最少步数参考（JSON）" })).toHaveAttribute("href", "/api/photon-relay.json");
    await other.goto("http://127.0.0.1:4173/zh"); const choices = other.locator('details[name="recent-studios"]'); await expect(choices).toHaveCount(8); await choices.filter({has:other.locator("#photon-relay-feature")}).locator("summary").click(); await expect(other.locator("#photon-relay-feature a")).toBeVisible(); await choices.filter({has:other.locator("#wave-observatory-feature")}).locator("summary").click(); await expect(other.locator("#wave-observatory-feature a")).toBeVisible();
  } finally { await context.close(); }
});

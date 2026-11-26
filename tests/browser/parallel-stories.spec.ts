import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures";

const route = "/explore/parallel";
const screen = { left: "#parallel-a-title", right: "#parallel-b-title" };

test("Explore starts a double feature and aligns two turning points at the centre", async ({ page }) => {
  await page.goto("/explore");
  await page.locator(".atlas-hero").getByRole("link", { name: /Parallel Stories/ }).click();
  await expect(page).toHaveURL(route);
  await expect(page.getByLabel("Alignment")).toBeEnabled();
  await page.getByRole("button", { name: "Cross the break-even line" }).click();
  await expect(page.getByRole("slider")).toHaveValue("50");
  await expect(page.locator(screen.left)).toHaveText("Open the signal");
  await expect(page.locator(screen.right)).toHaveText("Cross the break-even line");
  await page.getByLabel("Alignment").selectOption("pace");
  await expect(page.locator(screen.left)).toHaveText("Separate the questions");
  await expect(page.locator(screen.right)).toHaveText("Cross the break-even line");
});

test("switching languages and sharing preserve the pair, its mode and the current scene", async ({ page, browser }) => {
  await page.goto(route + "#pair=coast.clock.turn.50");
  await expect(page.locator(screen.left)).toHaveText("Submerge a connection");
  await page.getByRole("button", { name: "Swap screens" }).click();
  await page.locator(".language-menu summary").click();
  await page.locator(".language-link").click();
  await expect(page).toHaveURL("/zh" + route + "#pair=clock.coast.turn.50");
  await expect(page.locator(screen.left)).toHaveText("换个节拍再出发");
  await expect(page.locator(screen.right)).toHaveText("让水淹过低鞍部");
  await page.getByRole("button", { name: "分享当前一幕" }).click();
  const url = await page.locator("input[readonly]").inputValue();
  const context = await browser.newContext();
  try {
    const receiver = await context.newPage();
    await receiver.goto(url);
    await expect(receiver.getByLabel("右幕", { exact: true })).toHaveValue("coast");
    await expect(receiver.getByRole("slider")).toHaveValue("50");
    await expect(receiver.locator(screen.right)).toHaveText("让水淹过低鞍部");
  } finally { await context.close(); }
});

test("playback reaches the next scene and exported notes contain both storyboards", async ({ page }) => {
  await page.goto(route);
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect(page.getByRole("button", { name: "Pause", exact: true })).toBeVisible();
  await expect(page.getByRole("slider")).not.toHaveValue("0", { timeout: 8000 });
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page.getByRole("button", { name: "A closing window" }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download comparison notes" }).click();
  const notes = await download;
  expect(notes.suggestedFilename()).toBe("parallel-fish-rail.md");
  const content = await readFile((await notes.path())!, "utf8");
  expect(content).toContain("/gaming/windows-and-chance#probability-title");
  expect(content).toContain("/life/transit-lab");
});

test("the Chinese screening room fits enlarged text and retains every transcript without scripts", async ({ page, browser }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/zh" + route);
  await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
  await expect(page.getByLabel("左幕", { exact: true })).toBeEnabled();
  await page.getByRole("button", { name: "更好的路线要花什么" }).click();
  await page.getByRole("slider").press("End");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const reader = await context.newPage();
    await reader.goto("http://127.0.0.1:4173/zh" + route);
    await expect(reader.locator("#parallel-transcripts details")).toHaveCount(8);
    await reader.locator("#parallel-transcripts summary").filter({ hasText: "回家要换的那一班车" }).click();
    await expect(reader.locator("#parallel-transcripts").getByRole("heading", { name: "停掉一段服务" })).toBeVisible();
  } finally { await context.close(); }
});

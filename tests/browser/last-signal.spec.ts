import { expect, test } from "./fixtures";

const path = "/explore/last-signal";
const readerAnchor = "#last-signal-reader";
const reader = (page: import("@playwright/test").Page) => page.locator(readerAnchor);

test("a keyboard choice changes the next scene, moves focus and can be rewound after reload", async ({ page }) => {
  await page.goto(path);
  const story = reader(page);
  const opening = story.getByRole("button", { name: /Walk out to the torch/ });
  await expect(opening).toBeEnabled();
  await opening.focus();
  await page.keyboard.press("Enter");
  await expect(story.getByRole("heading", { name: "The second click" })).toBeFocused();
  await story.getByRole("button", { name: /Switch to the backup set/ }).click();
  await expect(story.getByRole("heading", { name: "The person with the torch" })).toBeVisible();
  await expect(story.getByText("22:52").first()).toBeVisible();
  await page.reload();
  await expect(story.getByRole("heading", { name: "The person with the torch" })).toBeVisible();
  await story.getByRole("button", { name: "Return here · Twenty-three people under the roof" }).click();
  await story.getByRole("button", { name: /Open the waiting-room window/ }).click();
  await story.getByRole("button", { name: /Switch to the backup set/ }).click();
  await expect(story.getByRole("heading", { name: "Three coats on a bench" })).toBeVisible();
});

test("a share link replays the path in a fresh browser and carries across editions", async ({ page, browser }) => {
  await page.goto(path + "?route=1.00001" + readerAnchor);
  const story = reader(page);
  await expect(story.getByRole("heading", { name: "Someone who can see the gauge" })).toBeVisible();
  await story.getByRole("button", { name: "Share route" }).click();
  const shared = await story.getByRole("textbox", { name: "Route link" }).inputValue();
  expect(new URL(shared).searchParams.get("route")).toBe("1.00001");
  const otherContext = await browser.newContext();
  try {
    const other = await otherContext.newPage();
    await other.goto(shared);
    await expect(reader(other).getByRole("heading", { name: "Someone who can see the gauge" })).toBeVisible();
    await reader(other).getByRole("link", { name: "简体中文继续" }).click();
    await expect(other).toHaveURL(/\/zh\/explore\/last-signal\?route=1\.00001/);
    await expect(reader(other).getByRole("heading", { name: "看得见水尺的人" })).toBeVisible();
    await expect(reader(other).getByRole("button", { name: /把水尺通话切到备用台/ })).toBeEnabled();
  } finally {
    await otherContext.close();
  }
});

test("endings unlock comparison, replay and a downloadable log", async ({ page }) => {
  await page.goto(path + "?route=1.00001000000" + readerAnchor);
  const story = reader(page);
  await expect(story.getByText("Passenger crossing checklist")).toBeVisible();
  await story.getByRole("button", { name: /Call for the full passenger crossing/ }).click();
  await expect(story.getByRole("heading", { name: "The lights cross together" })).toBeVisible();
  await story.getByRole("button", { name: "Return here · The clean page" }).click();
  await story.getByRole("button", { name: /Open the covered platform/ }).click();
  await story.getByRole("button", { name: /Close the crossing and take care of the shore/ }).click();
  await expect(story.getByRole("heading", { name: "The long bench" })).toBeVisible();
  await story.getByText("Compare two endings", { exact: true }).click();
  await expect(story.getByRole("table").getByRole("rowheader", { name: "Elapsed minutes" })).toBeVisible();
  await expect(story.getByRole("heading", { name: "First fork · Choice 11" })).toBeVisible();
  const download = page.waitForEvent("download");
  await story.getByRole("button", { name: "Download log" }).click();
  expect((await download).suggestedFilename()).toBe("last-signal-en.txt");
  await page.reload();
  await expect(story.getByRole("heading", { name: /Ending archive 2\/5/ })).toBeVisible();
  await story.getByRole("listitem").filter({ hasText: "The lights cross together" }).getByRole("button").click();
  await expect(story.getByRole("heading", { name: "The lights cross together" })).toBeVisible();
});

test("invalid and shared links leave a usable saved route", async ({ page }) => {
  await page.goto(path);
  const story = reader(page);
  await story.getByRole("button", { name: /Open the waiting-room window/ }).click();
  await page.goto(path + "?route=1.00000");
  await expect(story.getByText(/This route link is invalid/)).toBeVisible();
  await expect(story.getByRole("heading", { name: "The second click" })).toBeVisible();
  await page.goto(path + "?route=1.00");
  await expect(story.getByRole("heading", { name: "The person with the torch" })).toBeVisible();
  await story.getByRole("button", { name: "Return to my saved route" }).click();
  await expect(story.getByRole("heading", { name: "The second click" })).toBeVisible();
});

test("both editions fit at 320 px with enlarged text and reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 850 });
  for (const prefix of ["", "/zh"]) {
    await page.goto(prefix + path + "?route=1.00001000000");
    await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
    const scene = page.locator('[data-signal-scene="bell"]');
    await expect(scene).toBeVisible();
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      expect(await scene.evaluate(node => getComputedStyle(node).animationName)).toBe("none");
    }
  }
});

test("the complete sample and story data can be found without scripts", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4173/zh" + path);
    await expect(page.getByRole("heading", { name: "屋檐下有二十三个人" })).toBeVisible();
    await page.getByText("读一条完整路线 · 含一个结局", { exact: true }).click();
    await expect(page.getByRole("heading", { name: "长椅上的一夜" })).toBeVisible();
    await page.getByText("故事数据 · 含全部结局", { exact: true }).click();
    await expect(page.getByRole("link", { name: /下载双语章节/ })).toHaveAttribute("href", "/api/last-signal.json");
  } finally {
    await context.close();
  }
});

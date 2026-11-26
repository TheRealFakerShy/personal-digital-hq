import { expect, test } from "./fixtures";

const path = "/explore/flow-relay";

test("chapter links deliver the matching scenario and both runs replay the same disruption", async ({ page }) => {
  await page.goto("/formula-1");
  await page.getByRole("link", { name: "Run this scenario" }).click();
  const scenario = page.getByLabel("Scenario", { exact: true });
  await expect(scenario).toHaveValue("pit-lane");
  await page.getByLabel("Give one station extra help").selectOption("2");
  await page.getByRole("button", { name: "Go to disruption" }).click();
  const slider = page.getByRole("slider", { name: /Replay position/ });
  await expect(slider).toHaveValue("10");
  await expect(page.locator("li[data-state=paused]")).toHaveCount(2);
  await slider.press("ArrowRight");
  await expect(slider).toHaveValue("11");
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect(slider).not.toHaveValue("11");
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page.getByRole("button", { name: "Step one" }).click();
  await expect(page.getByRole("button", { name: "Play", exact: true })).toBeVisible();
});

test("a matrix selection shares exactly and exports one CSV row per job", async ({ page, browser }) => {
  await page.goto(path);
  await page.getByLabel("Scenario", { exact: true }).selectOption("raid");
  await page.getByLabel("Give one station extra help").selectOption("2");
  await page.getByText("Compare 12 buffer and release combinations").click();
  await page.getByRole("button", { name: /^4 slots, 2 tick release gap/ }).click();
  await expect(page.getByLabel("Waiting slots per station")).toHaveValue("4");
  await expect(page.getByLabel("Minimum release gap")).toHaveValue("2");
  await page.getByLabel("Apply disruption to both runs").uncheck();
  await page.getByRole("button", { name: "Share this setup" }).click();
  const shared = await page.getByLabel("Setup link").inputValue();
  const context = await browser.newContext();
  try {
    const other = await context.newPage();
    await other.goto(shared.replace("/explore/", "/zh/explore/"));
    await expect(other.getByLabel("实验情境", { exact: true })).toHaveValue("raid");
    await expect(other.getByLabel("每站候队容量")).toHaveValue("4");
    await expect(other.getByLabel("最短放行间隔")).toHaveValue("2");
    await expect(other.getByLabel("给一个工位加派人手")).toHaveValue("2");
    await expect(other.getByLabel("两套方案都启用中断")).not.toBeChecked();
    const download = other.waitForEvent("download");
    await other.getByRole("button", { name: "下载逐项记录（CSV）" }).click();
    expect((await download).suggestedFilename()).toBe("flow-relay-raid.csv");
  } finally {
    await context.close();
  }
});

test("Chinese enlarged text fits a 320px viewport even with the comparison matrix open", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/zh" + path);
  await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
  await page.getByText("比较 12 种容量与放行组合").click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await expect(page.getByRole("link", { name: /换乘实验室/ })).toBeVisible();
});

test("scenario, method and JSON source are readable with JavaScript disabled", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4173" + path);
    await expect(page.getByRole("heading", { name: "Flow Relay", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "The lunch rush", exact: true })).toBeVisible();
    await expect(page.getByLabel("Scenario", { exact: true })).toBeDisabled();
    await expect(page.getByRole("link", { name: "Four scenario inputs (JSON)" })).toHaveAttribute("href", "/api/flow-relay.json");
  } finally {
    await context.close();
  }
});

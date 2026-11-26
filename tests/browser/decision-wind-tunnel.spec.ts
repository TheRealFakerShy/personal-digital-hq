import { expect, test } from "./fixtures";

const path = "/explore/decision-wind-tunnel";

test("the Explore feature opens the wind tunnel and a priority change switches the leading option", async ({ page }) => {
  await page.goto("/explore");
  await page.locator(".atlas-hero").getByRole("link", { name: /Decision Wind Tunnel/ }).click();
  await expect(page).toHaveURL(path);
  const speed = page.getByRole("slider", { name: "Speed" });
  await expect(speed).toBeEnabled();
  await expect(page.getByRole("region", { name: "Current result" })).toContainText("Take the parallel line");
  await page.getByRole("button", { name: "Pin current setup" }).click();
  await speed.press("End");
  await expect(speed).toHaveValue("100");
  await expect(page.getByRole("region", { name: "Current result" }).locator("strong").first()).toHaveText("Change at the hub");
  await page.getByRole("button", { name: "Restore reference" }).click();
  await expect(speed).toHaveValue("34");
});

test("editing a rating and sharing reopens the identical scenario in another browser context", async ({ page, browser }) => {
  await page.goto(path);
  await page.getByLabel("Scenario").selectOption("pit");
  await page.getByText("View and edit the ratings", { exact: true }).click();
  const speed = page.getByRole("group", { name: "Undercut now", exact: true }).getByRole("spinbutton", { name: "Pace" });
  await speed.fill("22");
  await page.getByRole("button", { name: "Share this setup" }).click();
  const shared = await page.locator("input[readonly]").inputValue();
  const other = await browser.newContext();
  try {
    const receiver = await other.newPage();
    await receiver.goto(shared);
    await expect(receiver.getByLabel("Scenario")).toHaveValue("pit");
    await receiver.getByText("View and edit the ratings", { exact: true }).click();
    await expect(receiver.getByRole("group", { name: "Undercut now", exact: true }).getByRole("spinbutton", { name: "Pace" })).toHaveValue("22");
  } finally {
    await other.close();
  }
});

test("pointer input moves the priority marker and the Chinese tool retains its result at 320px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/zh" + path);
  await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
  await expect(page.getByLabel("实验情境")).toBeEnabled();
  const map = page.getByTestId("wind-map");
  await map.scrollIntoViewIfNeeded();
  const box = (await map.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + 3);
  expect(Number(await page.getByRole("slider", { name: "到达快" }).inputValue())).toBeGreaterThan(95);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  await page.getByText("查看与编辑评分", { exact: true }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
});

test("the first scenario, scoring matrix and related case remain readable without scripts", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4173/zh" + path);
    await expect(page.getByRole("heading", { name: "决策风洞", exact: true })).toBeVisible();
    await expect(page.getByRole("region", { name: "当前结果" })).toContainText("绕行平行线路");
    await expect(page.getByRole("link", { name: "轨道换乘实验室", exact: true })).toHaveAttribute("href", "/zh/life/transit-lab");
    await page.getByText("查看与编辑评分", { exact: true }).click();
    await expect(page.getByRole("spinbutton").first()).toHaveValue("55");
  } finally {
    await context.close();
  }
});

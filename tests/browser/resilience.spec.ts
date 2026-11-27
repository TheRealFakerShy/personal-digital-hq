import { expect, test } from "./fixtures";

const path = "/explore/resilience";

test("the chapter link opens a matching drill and keyboard activation restores both pit-wall outcomes", async ({ page }) => {
  await page.goto("/formula-1");
  await page.getByRole("link", { name: /The pit wall loses a feed/ }).click();
  await expect(page.getByRole("heading", { name: "The pit wall loses a feed" })).toBeVisible();
  const release = page.locator("[data-node=release]");
  const tyres = page.locator("[data-node=tyre-call]");
  await expect(release).toHaveAttribute("data-state", "blocked");
  await expect(tyres).toHaveAttribute("data-state", "blocked");
  const budget = page.getByRole("slider", { name: "Budget" });
  await budget.press("End");
  await expect(budget).toHaveValue("5");
  for (const name of ["Post a trackside spotter", "Prepare a garage check", "Activate driver report"]) {
    const checkbox = page.getByRole("checkbox", { name: new RegExp(name) });
    await checkbox.press("Space");
    await expect(checkbox).toBeChecked();
  }
  await expect(release).toHaveAttribute("data-state", "up");
  await expect(tyres).toHaveAttribute("data-state", "up");
  await release.press("Enter");
  await page.getByRole("button", { name: "Estimate gap", exact: true }).click();
  await expect(page.locator("[data-node=gap]")).toBeFocused();
  await expect(page.getByText("5/5", { exact: true })).toBeVisible();
});

test("a ranked plan can be applied, shared across languages and exported", async ({ page, browser }) => {
  await page.goto("/explore");
  await page.locator(".atlas-hero").getByRole("link", { name: /Resilience Lab/ }).click();
  await page.getByRole("button", { name: "City", exact: true }).click();
  await page.getByText(/^Compare all/).click();
  const plans = page.getByRole("table");
  await plans.getByRole("button").first().click();
  await expect(page.locator("[data-node=meet]")).toHaveAttribute("data-state", "up");
  await expect(page.locator("[data-node=change]")).toHaveAttribute("data-state", "blocked");
  await page.getByRole("button", { name: "Share this setup" }).click();
  const share = await page.getByLabel("Share link").inputValue();
  const context = await browser.newContext();
  try {
    const other = await context.newPage();
    await other.goto(share.replace(path, "/zh" + path));
    await expect(other.getByRole("button", { name: "城市出行", exact: true })).toHaveAttribute("aria-pressed", "true");
    await expect(other.getByLabel("选择要模拟的故障")).toHaveValue("combined");
    await expect(other.getByRole("checkbox", { name: /提前约好碰头点/ })).toBeChecked();
    const download = other.waitForEvent("download");
    await other.getByRole("button", { name: "下载方案对照表（CSV）" }).click();
    expect((await download).suggestedFilename()).toBe("resilience-city.csv");
  } finally {
    await context.close();
  }
});

test("the map and open plan matrix fit enlarged Chinese text at 320px in both themes", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await page.goto("/zh" + path);
  await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
  await page.getByRole("button", { name: "城市出行", exact: true }).click();
  await page.getByText(/^比较预算内的/).click();
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    expect(await page.locator("[data-node=meet]").evaluate(node => node.getBoundingClientRect().right)).toBeLessThan(320);
  }
});

test("the initial comparison and all four briefs remain readable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4173" + path);
    await expect(page.getByRole("heading", { name: "Resilience Lab", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Getting across town after a closure" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Branch", exact: true })).toBeDisabled();
    await expect(page.getByRole("link", { name: "Get all four scenario definitions (JSON)" })).toHaveAttribute("href", "/api/resilience.json");
  } finally {
    await context.close();
  }
});

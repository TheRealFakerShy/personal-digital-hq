import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures";

test("four decision labs respond to orders, approval, shortage and spend inputs", async ({ page }) => {
  await page.goto("/work/decision-cases");
  const order = page.locator("#lab-monday");
  await order.locator("summary").click();
  await expect(order.getByText("160", { exact: true })).toBeVisible();
  await order.getByRole("slider", { name: "Orders", exact: true }).press("End");
  await expect(order.getByText("320", { exact: true })).toBeVisible();
  await expect(order.getByText("+120", { exact: true })).toBeVisible();
  const approval = page.locator("#lab-approval");
  await approval.locator("summary").click();
  await expect(approval.getByRole("row", { name: /^5000/ })).toContainText("Continue");
  await approval.getByRole("combobox", { name: "Comparison" }).selectOption("inclusive");
  await expect(approval.getByRole("row", { name: /^5000/ })).toContainText("Send for review");
  await expect(approval.getByRole("row", { name: /^Blank/ })).toContainText("Request an amount");
  const bike = page.locator("#lab-zero");
  await bike.locator("summary").click();
  await expect(bike.getByText("Move one bike", { exact: true })).toBeVisible();
  await bike.getByRole("checkbox").uncheck();
  await expect(bike.getByText("Leave it in place", { exact: true })).toBeVisible();
  const budget = page.locator("#lab-schedule");
  await budget.locator("summary").click();
  await expect(budget.getByText("-25", { exact: true })).toBeVisible();
  await expect(budget.getByText("-10", { exact: true })).toBeVisible();
  await budget.getByRole("slider", { name: "Actual cost" }).press("Home");
  await expect(budget.getByText("+35", { exact: true })).toBeVisible();
});

test("answer projects from the Work entry, keep progress and export a review", async ({ page }) => {
  await page.goto("/work");
  await page.getByRole("link", { name: /Open the cases/ }).click();
  const monday = page.locator("#decision-monday");
  await monday.getByRole("button", { name: /blame weak promotion/ }).click();
  await expect(monday.getByText(/Suggested action/)).toBeVisible();
  await monday.getByRole("button", { name: /identify what to check next/ }).click();
  await expect(monday.getByText(/Suggested action/)).toHaveCount(0);
  await page.locator("#decision-approval").getByRole("button", { name: /confirm the boundary/i }).click();
  await expect(page.getByText("2 of 8 answered")).toBeVisible();
  await page.reload();
  await expect(page.getByText("2 of 8 answered")).toBeVisible();
  const waiting = page.waitForEvent("download");
  await page.getByRole("button", { name: /Download answered cases/ }).click();
  const report = await readFile((await (await waiting).path())!, "utf8");
  expect(report).toContain("The Monday meeting");
  expect(report).toContain("Right on the threshold");
  expect(report).not.toContain("Who maintains it?");
  await page.goto("/zh/work/decision-cases");
  await expect(page.getByText("已作答 2 / 8")).toBeVisible();
});

for (const [path, scheme] of [["/zh/work/decision-cases", "light"], ["/work/decision-cases", "dark"]] as const) {
  test(`${scheme} edition fits 320px with an expanded answer`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto(path);
    await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
    const choice = page.locator("#decision-monday").getByRole("button").first();
    await choice.press("Enter");
    await expect(choice).toHaveAttribute("aria-pressed", "true");
    await page.locator("#lab-monday summary").click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  });
}

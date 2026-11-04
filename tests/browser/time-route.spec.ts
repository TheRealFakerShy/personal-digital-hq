import { expect, test } from "./fixtures";

test("a timed route stays within budget and restores only that route's progress", async ({ page }) => {
  await page.goto("/zh/explore?trail=evidence&minutes=25#time-route");
  const route = page.locator("#time-route");
  await expect(route.getByRole("listitem")).toHaveCount(4);
  await route.getByRole("checkbox").first().check();
  await expect(route.getByRole("status")).toContainText("已完成 1／4 站");
  await route.getByRole("button", { name: "5 分钟" }).click();
  await expect(route.getByRole("listitem")).toHaveCount(1);
  await expect(route.getByRole("checkbox").first()).not.toBeChecked();
  await route.getByRole("button", { name: "25 分钟" }).click();
  await expect(route.getByRole("checkbox").first()).toBeChecked();
  await page.reload();
  await expect(route.getByRole("checkbox").first()).toBeChecked();
  await expect(route.getByRole("link", { name: "打开可分享路线" })).toHaveAttribute("href", "/zh/explore?trail=evidence&minutes=25#time-route");
});

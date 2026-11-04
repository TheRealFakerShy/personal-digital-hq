import { expect, test } from "./fixtures";

test("threshold map updates the selected cell, signed margin and export when assumptions change", async ({ page }) => {
  await page.goto("/zh/explore#threshold-map");
  const map = page.locator("#threshold-map");
  await expect(map.locator("tbody td")).toHaveCount(25);
  await expect(map.getByRole("status")).toContainText("刚好卡线");
  await map.getByRole("button", { name: "步行路线" }).click();
  await expect(map.getByRole("status")).toContainText("+2");
  const position = map.getByRole("slider").first();
  await position.press("End");
  await expect(position).toHaveAttribute("aria-valuetext", "19 分钟");
  await expect(map.getByRole("status")).toContainText("-6");
  await expect(map.locator('td[aria-current="true"]')).toHaveText("-6");
  await expect(map.locator("a[download]")).toHaveAttribute("download", "threshold-map-walk-zh.csv");
});

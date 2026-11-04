import { expect, test } from "./fixtures";

test("the fishing chain compares a conditional lift without changing the other gates", async ({ page }) => {
  await page.goto("/zh/gaming/windows-and-chance#fishing-chain");
  const lab = page.locator("#fishing-chain");
  await expect(lab.getByRole("status")).toContainText("18.2");
  await lab.getByRole("button", { name: "开了鱼识，还是没上鱼" }).click();
  await lab.getByRole("group", { name: "比较提升位置" }).getByRole("button", { name: /最终上鱼/ }).click();
  await expect(lab.getByRole("status")).toContainText("19.6");
  await expect(lab.getByRole("listitem").first()).toContainText("80% → 80%");
  await expect(lab.getByRole("listitem").last()).toContainText("25% → 35%");
  await lab.getByRole("slider").press("Home");
  await expect(lab.getByRole("status")).toContainText("14 窗");
});

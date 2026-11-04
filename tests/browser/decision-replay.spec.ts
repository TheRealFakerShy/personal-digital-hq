import { expect, test } from "./fixtures";

test("decision replay reveals the new detail after an initial choice and resets between scenarios", async ({ page }) => {
  await page.goto("/zh/explore#decision-replay");
  const replay = page.locator("#decision-replay");
  await expect(replay.getByText("现在多知道一件事", { exact: true })).toHaveCount(0);

  await replay.getByRole("button", { name: "把体验任务缩小一半" }).press("Enter");
  await expect(replay.getByText("现在多知道一件事", { exact: true })).toBeVisible();
  await replay.getByRole("button", { name: "让预约后改期更容易" }).click();
  await expect(replay.getByText("你改了决定", { exact: true })).toBeVisible();
  await replay.getByText("另一条路会怎样？", { exact: true }).click();
  await expect(replay.getByText(/缩小任务仍可能帮助/)).toBeVisible();

  await replay.getByRole("button", { name: "F1", exact: true }).click();
  await expect(replay.getByText("现在多知道一件事", { exact: true })).toHaveCount(0);
  await expect(replay.getByRole("link", { name: /进站的代价/ })).toHaveAttribute("href", "/zh/formula-1/the-cost-of-a-stop");
});

import { expect, test } from "./fixtures";

test("walk measurements distinguish a blank from zero and remain separate by method", async ({ page }) => {
  await page.goto("/zh/life/singapore#walk-workbook");
  const book = page.locator("#walk-workbook");
  const values = book.locator('input[inputmode="decimal"]');
  await values.first().fill("0");
  await expect(book.getByRole("status")).toContainText("留空不会算作零");
  await values.last().fill("12.5");
  await expect(book.getByRole("status")).toHaveText("B − A: +12.5 秒");
  await book.getByRole("button", { name: "保存这组观察" }).click();
  await book.getByRole("button", { name: "多久能坐下来" }).click();
  await expect(values.first()).toHaveValue("");
  await book.getByRole("button", { name: "等多久才能过街" }).click();
  await expect(values.last()).toHaveValue("12.5");
  await page.reload();
  await expect(values.last()).toHaveValue("12.5");
});

import { expect, test } from "./fixtures";

test("a shared question restores its own saved note without carrying notes in the URL", async ({ page }) => {
  await page.goto("/explore?lens=handoff#cross-lens");
  const desk = page.locator("#cross-lens");
  const handoff = desk.getByRole("button", { name: "What should the next person inherit?" });
  const smallTest = desk.getByRole("button", { name: "What is the smallest useful test?" });
  const note = desk.getByRole("textbox");

  await expect(handoff).toHaveAttribute("aria-pressed", "true");
  await note.fill("Review the boundary example.");
  await desk.getByRole("button", { name: "Save note" }).click();
  await expect(desk.getByRole("status")).toContainText("Notebook updated");

  await smallTest.click();
  await expect(note).toHaveValue("");
  await note.fill("Observe attendance first.");
  await handoff.click();
  await expect(note).toHaveValue("Review the boundary example.");
  await smallTest.click();
  await expect(note).toHaveValue("Observe attendance first.");
  await expect(desk.getByRole("link", { name: "Open question link" })).toHaveAttribute("href", "/explore?lens=small-test#cross-lens");
  await expect(desk.getByRole("link", { name: "Download this comparison outline" })).toHaveAttribute("href", /Observe%20attendance%20first/);

  await page.goto("/zh/explore?lens=handoff#cross-lens");
  await expect(page.locator("#cross-lens textarea")).toHaveValue("Review the boundary example.");
  await expect(page.locator("#cross-lens [aria-pressed=true]")).toHaveText("交给下一个人时，该留下什么？");
});

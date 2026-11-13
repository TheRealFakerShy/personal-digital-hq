import { expect, test } from "./fixtures";

test("the deck scores each card once, preserves answers through filtering and resets", async ({ page }) => {
  await page.goto("/explore/experiment-cards");
  const deck = page.locator("#experiment-deck");
  await expect(deck.getByRole("article")).toHaveCount(8);
  const cutoff = deck.locator("#cutoff");
  await cutoff.getByRole("button", { name: "Yes, it starts on the cutoff" }).click();
  await expect(cutoff.getByRole("status")).toContainText("Correct");
  await expect(cutoff.getByRole("button", { name: "No, it starts one second late" })).toBeDisabled();
  await deck.getByRole("button", { name: "Cities", exact: true }).click();
  await expect(deck.getByRole("article")).toHaveCount(2);
  await deck.locator("#canopy").getByRole("button", { name: "North walk" }).click();
  await expect(deck.getByText("2/8 answered · 1 correct")).toBeVisible();
  await deck.getByRole("button", { name: "Racing", exact: true }).click();
  await expect(cutoff.getByRole("status")).toBeVisible();
  await cutoff.getByRole("link").click();
  await expect(page.getByTestId("qualifying-status")).toHaveText(/^P\d$/);
  await page.goto("/explore/experiment-cards");
  await expect(deck.getByText("2/8 answered · 1 correct")).toBeVisible();
  await deck.getByRole("button", { name: "Reset answers" }).click();
  await expect(deck.getByText("0/8 answered · 0 correct")).toBeVisible();
});

test("the Chinese deck fits at 320px with enlarged type and opens the matching winter case", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/zh/explore/experiment-cards");
  await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  const winter = page.locator("#winter");
  await winter.getByRole("button", { name: "从 10 个降到 0 个" }).click();
  await expect(winter.getByRole("status")).toContainText("答对了");
  await winter.getByRole("link").click();
  await expect(page.getByTestId("departure-count-north-a")).toHaveText("10 个达标起点");
  await expect(page.getByTestId("departure-count-north-b")).toHaveText("0 个达标起点");
});

test("the probability challenge opens a reproducible two-window comparison", async ({ page }) => {
  await page.goto("/explore/experiment-cards");
  await page.locator("#independent").getByRole("link").click();
  await expect(page.getByTestId("window-single-a")).toHaveText("50.00%");
  await expect(page.getByTestId("window-cumulative-a")).toHaveText("75.00%");
});

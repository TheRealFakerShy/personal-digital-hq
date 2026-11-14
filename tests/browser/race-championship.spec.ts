import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures";

test("finish a cup from qualifying and reopen the saved season", async ({ page }) => {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:4173(?:\/|$))/, route => route.abort());
  await page.goto("/formula-1/race-weekend");
  await page.getByRole("link", { name: /Car 19 Championship/ }).click();
  await page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Rain Cup", exact: true }) }).last()
    .getByRole("link", { name: /Start a new season/ }).click();
  for (let round = 1; round <= 3; round++) {
    await page.getByRole("link", { name: new RegExp(`Round ${round}: enter qualifying`) }).click();
    await expect(page.getByTestId("qualifying-desk").getByText(`Rain Cup · Round ${round}`, { exact: false })).toBeVisible();
    await page.getByRole("link", { name: /Start the race from/ }).click();
    const run = page.getByRole("button", { name: "Run the next three laps" });
    await run.click();
    if (round === 1) {
      await page.goto("/formula-1/championship");
      await page.getByRole("link", { name: /Resume current race/ }).click();
      await expect(page.getByTestId("weekend-progress")).toContainText("3/12");
    }
    for (let stint = 0; stint < 3; stint++) await run.click();
    await page.getByRole("link", { name: /Record championship result/ }).click();
    await expect(page.getByText("Finished rounds").getByText(`${round} / 3`, { exact: true })).toBeVisible();
    const board = page.getByRole("table");
    const values = await board.locator("tbody tr td:nth-child(3)").allTextContents();
    expect(values.map(Number).reduce((sum, value) => sum + value, 0)).toBe(round * 22);
  }
  await expect(page.getByText(/^Champion ·/)).toBeVisible();
  await expect(page.getByRole("link", { name: /enter qualifying/ })).toHaveCount(0);
  const pending = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download results CSV" }).click();
  expect((await readFile((await (await pending).path())!, "utf8")).split("\r\n")).toHaveLength(13);
  await page.goto("/zh/formula-1/championship");
  await expect(page.getByRole("heading", { name: "雨战杯", exact: true }).first()).toBeVisible();
  await expect(page.getByText(/^冠军 ·/)).toBeVisible();
});

test("bad season results are rejected and the published rules match the game", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/zh/formula-1/championship?cup=world&results=%5B1%5D");
  await expect(page.getByText(/赛季链接无法读取/)).toBeVisible();
  await page.getByRole("heading", { name: "世界巡回赛" }).locator("..").getByRole("link").click();
  await expect(page.getByRole("heading", { name: "车手积分榜" })).toBeVisible();
  await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  const rules = JSON.parse(await readFile("out/api/race-championship.json", "utf8"));
  expect(rules.pointsByPlace).toEqual([10, 6, 4, 2]);
  expect(rules.cups.map((cup: { rounds: string[] }) => cup.rounds.length)).toEqual([5, 3, 3]);
  expect(rules.circuits).toHaveLength(5);
});

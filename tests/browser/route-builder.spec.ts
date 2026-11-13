import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures";

const path = "/explore/route-builder";

test("edit a route, restore its order and download the same stops", async ({ page }) => {
  await page.goto(path);
  const catalogue = page.getByRole("region", { name: "Choose your stops" });
  const route = page.getByRole("region", { name: "My route" });
  await catalogue.getByRole("searchbox").fill("shade studio");
  await catalogue.getByRole("button", { name: "Add Shade Studio" }).click();
  await expect(route.getByTestId("route-count")).toHaveText("4/8");
  await route.getByRole("button", { name: "Move Shade Studio up" }).click();
  await route.getByRole("button", { name: "Remove Qualifying Desk" }).click();
  await page.reload();
  await expect(route.getByRole("listitem")).toHaveCount(3);
  await expect(route.getByRole("listitem").nth(1)).toContainText("Shade Studio");
  const pending = page.waitForEvent("download");
  await route.getByRole("button", { name: "Download Markdown" }).click();
  const file = await readFile((await (await pending).path())!, "utf8");
  expect(file).toContain("2. [Shade Studio](<https://www.ronaldoli.com/life/shade-studio>)");
});

test("a qualifying change and race launch preserve the active route", async ({ page }) => {
  await page.goto(path);
  const route = page.getByRole("region", { name: "My route" });
  await route.getByRole("link", { name: "Qualifying Desk" }).click();
  const navigation = page.getByRole("complementary", { name: "Custom route" });
  await expect(navigation).toContainText("Stop 1 of 3");
  await page.getByRole("slider", { name: "Release time" }).press("Home");
  const launch = page.getByRole("link", { name: /Start the race from P\d/ });
  const grid = (await launch.textContent())?.match(/P\d/)?.[0];
  await launch.click();
  await expect(navigation).toContainText("Stop 2 of 3");
  await expect(page.getByTestId("weekend-grid")).toHaveText(grid!);
  await page.getByRole("button", { name: "Run the next three laps" }).click();
  await expect(navigation).toContainText("Stop 2 of 3");
  await navigation.getByRole("link", { name: "Next stop" }).click();
  await expect(navigation).toContainText("Stop 3 of 3");
  await navigation.getByRole("link", { name: "Finish and return to route" }).click();
  await expect(page.getByRole("region", { name: "My route" }).getByTestId("route-count")).toHaveText("3/8");
});

test("Chinese editor fits at 320px with enlarged text and rejects unknown stops", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/zh" + path + "?stops=unknown,fish,fish,route-builder");
  await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
  await expect(page.getByTestId("route-count")).toHaveText("1/8");
  await expect(page.getByRole("region", { name: "六条现成路线" }).getByRole("article")).toHaveCount(6);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
});

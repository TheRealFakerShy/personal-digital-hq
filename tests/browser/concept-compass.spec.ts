import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures";

test("compass works with external requests blocked and hands off the selected route", async ({ page }) => {
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:4173(?:\/|$))/, route => route.abort());
  await page.goto("/explore");
  await page.getByRole("link", { name: /Open Question Compass/ }).click();
  const choose = page.getByRole("navigation", { name: "Choose a question" });
  await choose.getByRole("link", { name: "Thresholds" }).click();
  await expect(page.getByRole("heading", { name: "An amount on the boundary" })).toBeVisible();
  await page.getByRole("button", { name: "Mark visited" }).first().click();
  await expect(page.getByText("1 / 4 visited")).toBeVisible();
  await page.reload();
  await expect(page.getByText("1 / 4 visited")).toBeVisible();
  await page.getByRole("navigation", { name: "Page navigation" }).getByRole("link", { name: /简体中文/ }).click();
  await expect(page).toHaveURL(/\/zh\/explore\/concept-routes\?topic=thresholds$/);
  await expect(page.getByText("已走 1 / 4 站")).toBeVisible();
  const edit = page.getByRole("link", { name: /在路线编辑器里调整四站/ });
  await edit.click();
  await expect(page).toHaveURL(url => url.pathname === "/zh/explore/route-builder"
    && url.searchParams.get("stops") === "decision-cases,bayes-lens,season-run-in,negotiation-room");
  await expect(page.getByRole("heading", { name: "路线编辑器", exact: true })).toBeVisible();
});

test("shared URLs retain the topic and the default route can be shared", async ({ page }) => {
  await page.goto("/explore/concept-routes");
  await page.getByRole("button", { name: "Share this question" }).click();
  await expect(page.locator("input[readonly]").filter({ visible: true }).last()).toHaveValue(/\?topic=timing$/);
  await page.getByRole("navigation", { name: "Choose a question" }).getByRole("link", { name: "Iteration" }).click();
  await expect(page).toHaveURL(/topic=iteration/);
  await page.goBack();
  await expect(page.getByRole("heading", { name: "When is waiting worth it?" })).toBeVisible();
});

test("the Chinese compass fits a narrow viewport with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/zh/explore/concept-routes?topic=constraints");
  await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
  await expect(page.getByRole("heading", { name: "经过每个航标" })).toBeVisible();
  await page.getByText("浏览全部八条路线", { exact: true }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
});

test("static JSON carries 32 bilingual stops pointing to exported pages", async () => {
  const data = JSON.parse(await readFile("out/api/concept-routes.json", "utf8"));
  expect(data.version).toBe(1);
  expect(new Set(data.routes.map((route: { id: string }) => route.id)).size).toBe(8);
  const all = new Set<string>();
  for (const route of data.routes) {
    expect(route.en.stops).toHaveLength(4);
    expect(route.zh.stops).toHaveLength(4);
    for (const [index, stop] of route.en.stops.entries()) {
      expect(route.zh.stops[index].href).toBe(stop.href);
      expect(route.zh.stops[index].id).toBe(stop.id);
      const path = stop.href.split(/[?#]/)[0];
      for (const locale of ["", "/zh"]) expect((await readFile(`out${locale}${path}.html`)).byteLength).toBeGreaterThan(0);
      all.add(stop.id);
    }
  }
  expect(all.size).toBe(32);
});

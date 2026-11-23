import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures";

test("the storm replay leads from a solved outage to an editable, shareable manual plan", async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!127\.0\.0\.1:4173(?:\/|$))/, request => request.abort());
  await page.goto("/work/sustainable-education");
  await page.getByRole("link", { name: "Open Microgrid Dispatch" }).click();
  await page.getByRole("link", { name: "The storm takes the grid offline" }).click();
  await expect(page.getByText("Serves 25 kWh more than leaving the battery idle.")).toBeVisible();
  const chart = page.getByRole("group", { name: "Inspect dispatch chart by interval" });
  await chart.getByRole("button", { name: "16:00–18:00" }).click();
  await expect(page.getByRole("heading", { name: "16:00–18:00 Grid outage" })).toBeVisible();
  await page.getByRole("button", { name: "Edit this plan manually" }).click();
  const action = page.getByRole("slider", { name: "Dispatch for this interval" });
  await expect(action).toHaveValue("-12");
  await action.press("ArrowRight");
  await expect(action).toHaveValue("-11");
  await expect(chart.getByRole("button", { name: "16:00–18:00, 1 kWh unserved" })).toBeVisible();
  await page.getByRole("button", { name: "Share plan" }).click();
  const recipient = await context.newPage();
  await recipient.goto(await page.getByRole("textbox", { name: "Plan link" }).inputValue());
  await expect(recipient.getByRole("button", { name: "Manual", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(recipient.getByRole("button", { name: "16:00–18:00, 1 kWh unserved" })).toBeVisible();
  const download = recipient.waitForEvent("download");
  await recipient.getByRole("button", { name: "Download dispatch CSV" }).click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("microgrid-dispatch.csv");
  const csv = await readFile((await file.path())!, "utf8");
  expect(csv.trim().split(/\r?\n/)).toHaveLength(13);
  expect(csv).toContain('"16:00","15","3","0","0","11"');
});

test("the chart and source table fit Chinese at 320px and 125% type", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/zh/work/microgrid?study=feeder-limit&capacity=72");
  const chart = page.getByRole("group", { name: "按时段查看调度图" });
  const current = chart.getByRole("button", { name: "00:00–02:00", exact: true });
  await current.focus();
  await current.press("ArrowRight");
  await expect(chart.getByRole("button", { name: "02:00–04:00", exact: true })).toBeFocused();
  const slider = page.getByRole("slider", { name: "回放时段" });
  await expect(slider).toHaveValue("1");
  await page.getByRole("button", { name: "播放", exact: true }).click();
  await expect.poll(async () => Number(await slider.inputValue())).toBeGreaterThan(1);
  await page.getByRole("button", { name: "暂停", exact: true }).click();
  await page.getByRole("button", { name: "电价与碳强度", exact: true }).click();
  await expect(chart.getByRole("button", { name: /02:00–04:00，0.13 元\/kWh，680 克/ })).toBeVisible();
  await page.getByText("模型规则与输入数据").click();
  await expect(page.getByRole("row", { name: /^18:00/ })).toContainText("49");
  await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  await expect(page.getByRole("navigation", { name: "页面导航" }).getByRole("link", { name: "English" }))
    .toHaveAttribute("href", /study=feeder-limit&capacity=72/);
});

test("the static export includes the default schedule and the six-study API", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("/work/microgrid");
    await expect(page.getByRole("heading", { name: "Microgrid Dispatch" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Sun over the school" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Compare plans" })).toBeVisible();
    const data = JSON.parse(await readFile("out/api/microgrid.json", "utf8"));
    expect(data.fictional).toBe(true);
    expect(data.intervalHours).toBe(2);
    expect(data.studies.flatMap((item: { intervals: unknown[] }) => item.intervals)).toHaveLength(72);
  } finally {
    await context.close();
  }
});

import { readFile } from "node:fs/promises";
import { expect, test } from "./fixtures";

test("a disrupted ferry journey can be replayed, exported and shared with its settings", async ({ page, context }) => {
  await context.route(/^https?:\/\/(?!127\.0\.0\.1:4173(?:\/|$))/, route => route.abort());
  await page.goto("/life");
  await page.getByRole("link", { name: "Open Transit Transfer Lab" }).click();
  await page.getByRole("link", { name: "Catch the evening ferry" }).click();
  const fast = page.getByRole("button", { name: /Earliest arrival/ });
  const simple = page.getByRole("button", { name: /Fewest transfers/ });
  await expect(fast).toContainText("18:07");
  await expect(simple).toContainText("18:15");
  await expect(page.getByText("With normal service")).toContainText("17:55");
  const replay = page.getByRole("slider", { name: "Replay time" });
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await expect.poll(async () => Number(await replay.inputValue())).toBeGreaterThan(1050);
  await expect(page.locator("canvas")).toBeVisible();
  await simple.click();
  await expect(replay).toHaveValue("1050");
  await page.getByLabel("Transfer access").selectOption("step-free");
  await page.getByRole("button", { name: "Share this journey" }).click();
  const href = await page.getByRole("textbox", { name: "Journey link" }).inputValue();
  const recipient = await context.newPage();
  await recipient.goto(href);
  await expect(recipient.getByRole("button", { name: /Fewest transfers/ })).toHaveAttribute("aria-pressed", "true");
  await expect(recipient.getByLabel("Transfer access")).toHaveValue("step-free");
  const downloadEvent = recipient.waitForEvent("download");
  await recipient.getByRole("button", { name: "Download journey CSV" }).click();
  const download = await downloadEvent;
  expect(download.suggestedFilename()).toBe("transit-journey.csv");
  expect(await readFile((await download.path())!, "utf8")).toContain('"Ferry Dock","18:15"');
});

test("Chinese timetable controls fit at 320px and support a minute-by-minute keyboard sweep", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("/zh/life/transit-lab?study=two-minutes");
  const chart = page.getByRole("region", { name: "出发时间扫描" });
  await expect(chart.getByText("扫描范围内最晚准时进站")).toContainText("17:54");
  await chart.getByRole("button", { name: "推迟 1 分钟" }).click();
  const selected = chart.getByRole("button", { name: /^17:54/ });
  await expect(selected).toHaveAttribute("aria-pressed", "true");
  await selected.focus();
  await selected.press("ArrowRight");
  await expect(chart.getByRole("button", { name: /^17:55/ })).toBeFocused();
  await expect(page.getByText("超时 1 分钟")).toBeVisible();
  expect(await chart.locator("[data-sweep-minute] span").first().evaluate(bar => bar.getBoundingClientRect().height)).toBeGreaterThan(0);
  await page.getByText("换乘通道耗时").click();
  await expect(page.getByRole("row", { name: /鼓楼巷/ })).toContainText("无通道");
  await page.evaluate(() => { document.documentElement.style.fontSize = "125%"; });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
  const english = page.getByRole("navigation", { name: "页面导航" }).getByRole("link", { name: "English" });
  await expect(english).toHaveAttribute("href", /study=two-minutes&start=1075/);
});

test("the static page exposes an initial itinerary and the API has a complete network dataset", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("/life/transit-lab");
    await expect(page.getByRole("heading", { name: "Transit Transfer Lab" })).toBeVisible();
    await expect(page.getByText("West Canal → River Terminal")).toBeVisible();
    const data = JSON.parse(await readFile("out/api/transit-lab.json", "utf8"));
    expect(data.fictional).toBe(true);
    expect(data.studies).toHaveLength(8);
    expect(data.networks.beijing.stations).toHaveLength(9);
    expect(data.networks.singapore.lines).toHaveLength(4);
  } finally {
    await context.close();
  }
});

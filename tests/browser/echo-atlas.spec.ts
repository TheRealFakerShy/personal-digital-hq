import { expect, test } from "./fixtures";
import { echoExpeditions, echoRoute, echoRouteActions, echoStep, encodeEcho, generateEchoChart, initialEchoState } from "../../lib/echo-atlas";

const path = "/gaming/echo-atlas";
test("sonar, keyboard navigation and undo consume exactly the displayed resources", async ({ page }) => {
  const chart = generateEchoChart(echoExpeditions[0].seed), action = echoRouteActions(chart.reference)[0];
  await page.goto(path + "?start=0#echo-console");
  await expect(page.getByTestId("echo-fuel")).toHaveText(String(chart.fuel));
  await page.getByRole("button", { name: "Sonar scan · 2 supplies", exact: true }).click();
  await expect(page.getByTestId("echo-fuel")).toHaveText(String(chart.fuel - 2));
  const canvas = page.getByLabel("Interactive sea chart", { exact: true });
  await canvas.focus();
  await canvas.press(({ N: "ArrowUp", E: "ArrowRight", S: "ArrowDown", W: "ArrowLeft" } as const)[action as "N" | "E" | "S" | "W"]);
  await expect(page.getByTestId("echo-step")).toHaveText("2 / 2");
  await expect(page.getByTestId("echo-fuel")).toHaveText(String(chart.fuel - 3));
  await page.getByRole("button", { name: "Undo last action" }).click();
  await expect(page.getByTestId("echo-fuel")).toHaveText(String(chart.fuel - 2));
  await page.getByRole("button", { name: "Rescue return" }).click();
  await expect(page.getByTestId("echo-fuel")).toHaveText(String(chart.fuel));
  await expect(page.getByRole("status").filter({ hasText: "Rescue returned" })).toBeVisible();
});

test("charted autopilot and cross-language sharing preserve the exact voyage and replay point", async ({ page, browser }) => {
  const chart = generateEchoChart(echoExpeditions[0].seed), initial = initialEchoState(chart);
  const scanned = echoStep(chart, initial, "P").state, target = chart.reference[3];
  const route = echoRoute(chart, chart.start, target, scanned.seen)!;
  await page.goto(path + "?start=0#echo-console");
  await page.getByRole("button", { name: "Sonar scan · 2 supplies", exact: true }).click();
  const canvas = page.getByLabel("Interactive sea chart", { exact: true }), box = (await canvas.boundingBox())!;
  await canvas.click({ position: { x: (target % 19 + .5) * box.width / 19, y: (Math.floor(target / 19) + .5) * box.height / 13 } });
  await page.getByRole("button", { name: "Sail plotted route", exact: true }).click();
  await expect(page.getByTestId("echo-step")).toHaveText(`${route.length} / ${route.length}`);
  await page.getByLabel("Voyage timeline", { exact: true }).press("Home");
  await page.getByRole("button", { name: "Share voyage", exact: true }).click();
  const url = await page.getByLabel("Voyage link", { exact: true }).inputValue();
  expect(new URL(url).searchParams.get("voyage")).toBe(encodeEcho({ seed: chart.seed, actions: "P" + echoRouteActions(route).join("") }));
  const context = await browser.newContext();
  try {
    const other = await context.newPage();
    await other.goto(url.replace("/gaming/", "/zh/gaming/"));
    await expect(other.getByTestId("echo-step")).toHaveText(`0 / ${route.length}`);
    await expect(other.getByTestId("echo-fuel")).toHaveText(String(chart.fuel));
    await other.getByRole("button", { name: "回到最新船位", exact: true }).click();
    await expect(other.getByTestId("echo-fuel")).toHaveText(String(chart.fuel - 2 - route.length + 1));
    await other.getByRole("button", { name: "播放航程", exact: true }).click();
    await expect(other.getByRole("button", { name: "暂停回放", exact: true })).toBeVisible();
  } finally { await context.close(); }
});

test("a complete expedition records its best, reveals the debrief and exports genuine files", async ({ page }) => {
  const chart = generateEchoChart(echoExpeditions[0].seed), actions = echoRouteActions(chart.reference);
  const partial = encodeEcho({ seed: chart.seed, actions: actions.slice(0, -1).join("") });
  await page.goto(path + "?voyage=" + partial);
  const last = actions.at(-1)!;
  await page.getByRole("button", { name: ({ N: "North", E: "East", S: "South", W: "West" } as const)[last as "N" | "E" | "S" | "W"], exact: true }).click();
  await expect(page.getByRole("heading", { name: "Three signals, safely home." })).toBeVisible();
  await expect(page.getByTestId("echo-found")).toHaveText("3 / 3");
  await page.getByLabel("Show full-chart shortest tour (purple dashed line)").check();
  for (const [name, filename] of [["Export voyage JSON", "echo-atlas-voyage.json"], ["Export step-by-step CSV", "echo-atlas-log.csv"], ["Download chart SVG", `echo-atlas-${chart.seed}.svg`], ["Download chart PNG", `echo-atlas-${chart.seed}.png`]]) {
    const waiting = page.waitForEvent("download"); await page.getByRole("button", { name, exact: true }).click();
    expect((await waiting).suggestedFilename()).toBe(filename);
  }
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("ronaldoli-echo-atlas-v1") ?? "{}").records?.["first-light"]?.score)).toBe(1000);
  await page.reload();
  await expect(page.getByRole("heading", { name: "Three signals, safely home." })).toBeVisible();
  await page.getByLabel("Voyage timeline", { exact: true }).press("Home");
  await expect(page.getByTestId("echo-found")).toHaveText("0 / 3");
  await expect(page.getByRole("heading", { name: "Three signals, safely home." })).toHaveCount(0);
  await page.getByRole("button", { name: "Continue from this point", exact: true }).click();
  await expect(page.getByTestId("echo-step")).toHaveText("0 / 0");
});

test("custom charts, the UTC daily and bounded import failures keep a usable voyage", async ({ page }) => {
  await page.goto(path + "?voyage=1.invalid.N");
  await expect(page.getByRole("status").filter({ hasText: "could not be read" })).toBeVisible();
  await page.getByRole("button", { name: "Open daily chart", exact: true }).click();
  await expect(page.locator("#echo-console")).toContainText("day-");
  await page.getByText("Generate a chart or restore a voyage", { exact: true }).click();
  await page.getByLabel("Chart seed", { exact: true }).fill("my-new-chart-19");
  await page.getByRole("button", { name: "Generate and sail", exact: true }).click();
  await expect(page.locator("#echo-console")).toContainText("my-new-chart-19");
  await page.getByLabel("Voyage code or JSON", { exact: true }).fill('{"version":1,"voyage":"1.bad.N"}');
  await page.getByRole("button", { name: "Restore voyage", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "could not be restored" })).toBeVisible();
  await expect(page.locator("#echo-console")).toContainText("my-new-chart-19");
  await page.getByLabel("Voyage code or JSON", { exact: true }).fill('{"version":1,"voyage":"1.first-light.PP","step":1}');
  await page.getByRole("button", { name: "Restore voyage", exact: true }).click();
  await expect(page.getByTestId("echo-step")).toHaveText("1 / 2");
});

test("all expeditions fit both languages at five viewport sizes with enlarged phone text", async ({ page }) => {
  const errors: string[] = []; page.on("pageerror", error => errors.push(error.message));
  for (const prefix of ["", "/zh"]) {
    await page.goto(prefix + path);
    for (const width of [320, 390, 768, 1440, 1920]) {
      await page.setViewportSize({ width, height: 950 });
      await page.emulateMedia({ colorScheme: width % 3 ? "light" : "dark", reducedMotion: "reduce" });
      await page.evaluate(size => { document.documentElement.style.fontSize = size; }, width < 400 ? "125%" : "100%");
      for (const expedition of echoExpeditions) {
        await page.getByLabel(prefix ? "六次航行" : "Six expeditions", { exact: true }).selectOption(expedition.seed);
        await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      }
      await page.getByText(prefix ? "生成自己的海图，或恢复航程" : "Generate a chart or restore a voyage", { exact: true }).click();
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
  }
  expect(errors).toEqual([]);
});

test("the mobile fullscreen bridge keeps the vessel visible while touch controls are used", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/zh" + path + "?start=0#echo-console");
  await page.getByRole("button", { name: "全屏驾驶台", exact: true }).click();
  await expect.poll(() => page.evaluate(() => document.fullscreenElement?.id)).toBe("echo-console");
  await page.getByRole("button", { name: "向东", exact: true }).click();
  await expect(page.getByLabel("可操作海图", { exact: true })).toBeInViewport({ ratio: .8 });
  await expect(page.getByRole("button", { name: "声呐扫描 · 2 补给", exact: true })).toBeInViewport();
  await page.getByRole("button", { name: "退出全屏驾驶台", exact: true }).click();
  await expect.poll(() => page.evaluate(() => document.fullscreenElement)).toBeNull();
});

test("all eight new entrances retain their localized route", async ({ page }) => {
  for (const route of ["/", "/zh", "/explore", "/zh/explore", "/life", "/zh/life", "/gaming", "/zh/gaming"]) {
    await page.goto(route);
    await expect(page.locator("#echo-atlas-feature a")).toHaveAttribute("href", (route.startsWith("/zh") ? "/zh" : "") + path + "#echo-console");
  }
});

test("the bilingual expedition book and rules remain readable without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:4173/zh" + path);
    await expect(page.getByRole("heading", { name: "回声航图", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "同一条规则，六种走法。", exact: true })).toBeVisible();
    await expect(page.getByLabel("六次航行", { exact: true })).toBeDisabled();
    await expect(page.getByRole("link", { name: "下载六张完整海图与参照航线（JSON）" })).toHaveAttribute("href", "/api/echo-atlas.json");
  } finally { await context.close(); }
});

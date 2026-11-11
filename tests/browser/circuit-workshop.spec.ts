import type { Page } from "@playwright/test";
import { circuitBestKey, circuitHash, circuitJson, circuitPreset, readCircuit } from "../../lib/circuit-workshop";
import { themeStorageKey } from "../../lib/theme";
import { expect, test } from "./fixtures";

const path = "/formula-1/circuit-workshop";

async function open(page: Page, prefix = "") {
  await page.goto(prefix + path);
  const lab = page.getByTestId("circuit-workshop");
  await expect(lab.getByRole("button", { name: prefix ? "开始计时圈" : "Start timed lap" })).toBeEnabled();
  return lab;
}

test("canvas drag, coordinate controls and start-line edits change the portable project", async ({ page }) => {
  const lab = await open(page);
  const map = lab.getByTestId("circuit-map");
  await map.scrollIntoViewIfNeeded();
  const box = (await map.boundingBox())!;
  await page.mouse.move(box.x + box.width * .16, box.y + box.height * .25);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * .2, box.y + box.height * .28);
  await page.mouse.up();
  const x = lab.getByRole("slider", { name: "Point X" });
  expect(Number(await x.inputValue())).toBeCloseTo(200, -1);
  await x.focus();
  await page.keyboard.press("ArrowRight");
  await lab.getByLabel("Control point").selectOption("1");
  await lab.getByRole("button", { name: "Set start line" }).click();
  await expect(x).toHaveValue("410");
  await lab.getByRole("button", { name: "Insert point" }).click();
  await expect(lab.getByLabel("Control point").locator("option")).toHaveCount(10);
  await lab.getByRole("button", { name: "Delete point" }).click();
  await expect(lab.getByLabel("Control point").locator("option")).toHaveCount(9);
  const pending = page.waitForEvent("download");
  await lab.getByRole("button", { name: "Export JSON" }).click();
  const file = await pending;
  let raw = "";
  for await (const chunk of (await file.createReadStream())!) raw += chunk.toString();
  expect(readCircuit(raw)?.points[0]).toEqual([410, 115]);
});

test("shared layouts override local saves and invalid imports preserve the current circuit", async ({ page }) => {
  const lab = await open(page);
  await lab.getByRole("button", { name: "Longshore", exact: true }).click();
  await lab.getByRole("button", { name: "Save circuit" }).click();
  await page.reload();
  await expect(lab.getByLabel("Circuit name")).toHaveValue("Longshore");
  await page.goto(path + circuitHash(circuitPreset(3, "en")));
  await expect(lab.getByLabel("Circuit name")).toHaveValue("Night Switch");
  const file = lab.getByLabel("Import JSON");
  await file.setInputFiles({ name: "broken.json", mimeType: "application/json", buffer: Buffer.from("{") });
  await expect(lab.getByText("Unable to read this circuit project.")).toBeVisible();
  await expect(lab.getByLabel("Circuit name")).toHaveValue("Night Switch");
  await file.setInputFiles({ name: "quarry.json", mimeType: "application/json", buffer: Buffer.from(circuitJson(circuitPreset(2, "en"))) });
  await expect(lab.getByLabel("Circuit name")).toHaveValue("Quarry Bend");
  await lab.getByRole("button", { name: "Generate reference lap" }).click();
  const scrub = lab.getByRole("slider", { name: "Scrub reference lap" });
  await expect(scrub).toBeVisible();
  await scrub.focus();
  await page.keyboard.press("End");
  expect(Number(await scrub.inputValue())).toBeGreaterThan(40);
});

test("a complete timed lap records a best for its layout and keeps paused time still", async ({ page }) => {
  test.setTimeout(90_000);
  await page.clock.install();
  const lab = await open(page);
  await lab.getByRole("button", { name: "Longshore", exact: true }).click();
  await lab.getByRole("button", { name: "Start timed lap" }).click();
  await expect(lab.getByTestId("circuit-time")).toHaveText("3");
  await page.clock.runFor(3200);
  await page.keyboard.down("ArrowUp");
  await page.clock.runFor(1300);
  await page.keyboard.up("ArrowUp");
  await lab.getByRole("button", { name: "Pause", exact: true }).click();
  const time = await lab.getByTestId("circuit-time").innerText();
  await page.clock.runFor(1500);
  await expect(lab.getByTestId("circuit-time")).toHaveText(time);
  await lab.getByRole("button", { name: "Resume", exact: true }).click();
  await page.keyboard.down("ArrowUp");
  await page.clock.runFor(72_000);
  await page.keyboard.up("ArrowUp");
  await expect(lab.getByText("Timed lap complete.", { exact: true })).toBeVisible();
  const records = await page.evaluate(key => JSON.parse(localStorage.getItem(key)!), circuitBestKey);
  expect(records).toHaveLength(1);
  expect(records[0].splits).toHaveLength(3);
  await lab.getByRole("button", { name: "Back to editor" }).click();
  await lab.getByRole("button", { name: "Reverse direction" }).click();
  await expect(lab.getByTestId("circuit-best")).toHaveText("—");
  await lab.getByRole("button", { name: "Reverse direction" }).click();
  await expect(lab.getByTestId("circuit-best")).not.toHaveText("—");
});

test.describe("touch driving", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 900 } });

  test("the throttle accelerates during a touch and releases after cancellation", async ({ page }) => {
    await page.clock.install();
    const lab = await open(page);
    await lab.getByRole("button", { name: "Start timed lap" }).click();
    await page.clock.runFor(3200);
    const throttle = lab.getByRole("button", { name: "Throttle", exact: true });
    await throttle.scrollIntoViewIfNeeded();
    const bounds = (await throttle.boundingBox())!;
    const session = await page.context().newCDPSession(page);
    await session.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 }],
    });
    await page.clock.runFor(1000);
    const speed = lab.locator("dl dd").nth(1);
    const accelerating = parseInt(await speed.innerText());
    expect(accelerating).toBeGreaterThan(30);
    await session.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] });
    await page.clock.runFor(500);
    expect(parseInt(await speed.innerText())).toBeLessThan(accelerating);
  });
});

for (const [prefix, width, theme] of [["", 1440, "dark"], ["/zh", 390, "light"], ["/zh", 320, "dark"]] as const) {
  test(`${prefix || "en"} ${width}px ${theme} fits the circuit workshop at 125% text`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.addInitScript(({ key, theme }) => localStorage.setItem(key, theme), { key: themeStorageKey, theme });
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    const lab = await open(page, prefix);
    await page.addStyleTag({ content: "html {font-size:125% !important}" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    const map = lab.getByTestId("circuit-map");
    await map.scrollIntoViewIfNeeded();
    expect(await map.evaluate(canvas => (canvas as HTMLCanvasElement).getContext("2d")!.getImageData(0, 0, 1, 1).data[3])).toBe(255);
    await page.screenshot({ path: `circuit-${width}-editor.png` });
    await lab.getByRole("button", { name: prefix ? "开始计时圈" : "Start timed lap" }).click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    expect(errors).toEqual([]);
  });
}

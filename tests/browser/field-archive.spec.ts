import type { Page } from "@playwright/test";
import { themeStorageKey } from "../../lib/theme";
import { expect, test } from "./fixtures";

const path = "/explore/field-archive";

async function open(page: Page, prefix = "") {
  await page.goto(prefix + path);
  const lab = page.getByTestId("field-archive");
  await expect(lab.getByRole("searchbox")).toBeEnabled();
  return lab;
}

test("year, type and topic filters combine with bilingual multiword search", async ({ page }) => {
  const lab = await open(page);
  const search = lab.getByRole("searchbox");
  await search.pressSequentially("Cornell 2023");
  await expect(search).toHaveValue("Cornell 2023");
  await lab.getByRole("combobox", { name: "Type", exact: true }).selectOption("project");
  await lab.getByRole("combobox", { name: "Period", exact: true }).selectOption("2023");
  await expect(lab.getByTestId("archive-count")).toHaveText("2 records");
  await lab.getByRole("combobox", { name: "Topic", exact: true }).selectOption("places");
  await expect(page).toHaveURL(/(?:\?|&)topic=places(?:&|$)/);
  await expect(lab.getByTestId("archive-count")).toHaveText("1 record");
  await expect(lab.getByTestId("archive-record-project-greenway")).toBeVisible();
  await search.fill("康奈尔 绿道");
  await expect(lab.getByTestId("archive-record-project-greenway")).toBeVisible();
  await search.fill("no matching archive record 836");
  await expect(lab.getByTestId("archive-count")).toHaveText("0 records");
  await lab.getByRole("button", { name: "Clear filters" }).click();
  await expect(lab.getByTestId("archive-record-project-greenway")).toBeVisible();
});

test("records from different periods stay pinned and copied view links restore both", async ({ page }) => {
  const lab = await open(page);
  const period = lab.getByRole("combobox", { name: "Period", exact: true });
  await period.selectOption("2021");
  await lab.getByTestId("archive-record-project-siemens").getByRole("button", { name: "Add to comparison" }).click();
  await period.selectOption("2023");
  await lab.getByTestId("archive-record-project-greenway").getByRole("button", { name: "Add to comparison" }).click();
  const comparison = lab.locator("#archive-comparison");
  await expect(comparison.locator("article")).toHaveCount(2);
  await expect(lab.getByTestId("archive-record-project-service").getByRole("button", { name: "Add to comparison" })).toBeDisabled();
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", {
    configurable: true, value: { writeText: () => Promise.reject(Error("blocked")) },
  }));
  await lab.getByRole("button", { name: "Copy view link" }).click();
  const link = new URL(await lab.getByRole("textbox", { name: "Archive link" }).inputValue());
  expect(link.searchParams.get("compare")).toBe("project-siemens,project-greenway");
  expect(link.searchParams.get("year")).toBe("2023");
  await page.goto(link.pathname + link.search + link.hash);
  await expect(comparison.locator("article")).toHaveCount(2);
  await expect(comparison.getByRole("link", { name: /Open source/ }).first()).toHaveAttribute("href", "/work#project-siemens");
  await comparison.getByRole("button", { name: "Clear comparison" }).click();
  await expect(comparison.locator("article")).toHaveCount(0);
});

test("editorial comparison links load in place and browser back restores the previous view", async ({ page }) => {
  const lab = await open(page);
  const comparison = lab.locator("#archive-comparison");
  await page.getByRole("link", { name: /Compare these two records/ }).first().click();
  await expect(comparison.locator("article")).toHaveCount(2);
  expect(new URL(page.url()).searchParams.get("compare")).toBe("project-greenway,note-the-walk-a-map-leaves-out");
  await page.goBack();
  await expect(comparison.locator("article")).toHaveCount(0);
});

test("saving a project in the archive feeds the existing local reading list", async ({ page }) => {
  const lab = await open(page);
  await lab.getByRole("combobox", { name: "Period", exact: true }).selectOption("2023");
  const card = lab.getByTestId("archive-record-project-greenway");
  await card.getByText("Material & reflection", { exact: true }).click();
  await card.getByRole("button", { name: /Save for later/ }).click();
  await lab.getByRole("checkbox", { name: "Saved only" }).check();
  await expect(lab.getByTestId("archive-count")).toHaveText("1 record");
  await page.reload();
  await lab.getByRole("checkbox", { name: "Saved only" }).check();
  await expect(card).toBeVisible();
  await expect(lab.getByTestId("archive-count")).toHaveText("1 record");
});

for (const [prefix, width, theme] of [["", 1440, "dark"], ["/zh", 390, "light"], ["/zh", 320, "dark"]] as const) {
  test(`${prefix || "en"} ${width}px ${theme} fits with an open comparison at 125% text`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.addInitScript(({ key, theme }) => localStorage.setItem(key, theme), { key: themeStorageKey, theme });
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    const lab = await open(page, prefix);
    await page.addStyleTag({ content: "html { font-size:125% !important }" });
    await lab.getByRole("combobox", { name: prefix ? "载入推荐对照" : "Load a suggested pair" }).selectOption("0");
    await expect(lab.locator("#archive-comparison article")).toHaveCount(2);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
    await page.screenshot({ path: `field-archive-${width}.png` });
    expect(errors).toEqual([]);
  });
}

test("without JavaScript the archive and source links remain readable", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 900 } });
  try {
    const page = await context.newPage();
    await page.goto("/zh" + path);
    const project = page.getByTestId("archive-record-project-greenway");
    await expect(project.getByRole("link")).toHaveAttribute("href", "/zh/work#project-greenway");
    await project.getByText("材料与回看", { exact: true }).click();
    await expect(project.getByText("可查看的材料", { exact: true })).toBeVisible();
    await expect(page.locator("#archive-essays-title")).toBeVisible();
  } finally {
    await context.close();
  }
});

import { expect, test } from "@playwright/test";

test.use({ locale: "zh-CN", reducedMotion: "reduce" });

test("profession targets follow level changes before creating a set", async ({ page }) => {
  await page.goto("/prism/index.html");
  await expect(page.locator("#solve")).toBeEnabled();
  await page.selectOption("#job", "FSH");
  await expect(page.locator("#profession-panel")).toBeVisible();
  await page.selectOption("#fisher-large", "2780");
  await page.selectOption("#profession-preset", "fish-ew");
  await expect(page.locator('[data-prof-target="GTH"]')).toHaveValue("3300");
  await expect(page.locator('[data-prof-target="PCP"]')).toHaveValue("2780");
  await page.locator("#level").fill("50");
  await page.locator("#level").dispatchEvent("change");
  await expect(page.locator("#sync")).toHaveValue("50");
  await expect(page.locator('[data-prof-target="GTH"]')).toHaveValue("403");
  await expect(page.locator('[data-prof-target="PCP"]')).toHaveValue("");
  await page.locator("#level").fill("100");
  await page.locator("#level").dispatchEvent("change");
  await expect(page.locator("#sync")).toHaveValue("100");
  await expect(page.locator('[data-prof-target="GTH"]')).toHaveValue("3300");
  await expect(page.locator('[data-prof-target="PCP"]')).toHaveValue("2780");
  await page.selectOption("#job", "CUL");
  await expect(page.locator('[data-prof-target="CMS"]')).toHaveValue("5620");
  await expect(page.locator("#fisher-large")).toHaveCount(0);
  await page.selectOption("#job", "WHM");
  await expect(page.locator("#profession-panel")).toBeHidden();
  await expect(page.locator("#target-gcd")).toBeEnabled();
  await expect(page.locator("#target-stat")).toBeEnabled();
});

test("equipment details stay within a phone viewport and restore keyboard focus", async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("https://v2.xivapi.com/**", (route) => route.abort());
  await page.goto("/prism/index.html");
  await expect(page.locator("#solve")).toBeEnabled();
  await page.locator("#solve").click();
  const opener = page.locator("[data-inspect]").first();
  await expect(opener).toBeVisible({ timeout: 45000 });
  await opener.click();
  const dialog = page.locator("#equipment-detail-dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".detail-acquisition")).toBeVisible();
  for (let i = 0; i < 12; i += 1) await page.keyboard.press("Tab");
  expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
  expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test("late source icons preserve expanded details and keyboard position", async ({ page }) => {
  await page.route("https://v2.xivapi.com/**", (route) => route.abort());
  await page.goto("/prism/index.html");
  await expect(page.locator("#solve")).toBeEnabled();
  const result = await page.evaluate(async () => {
    // Mount an isolated real dialog with a deliberately deferred metadata request.
    const modulePath = "/prism/equipment-detail.js";
    const { mountEquipmentDetails } = await import(modulePath);
    document.body.innerHTML = '<div id="gear"><button data-inspect="head">Inspect</button></div>';
    const g = { id: 1, name: "Test item", level: 720, equipLevel: 100, materiaSlot: 0, sources: [{ kind: "exchange", npc_name: "Vendor", costs: [{ id: 2, name: "Token", amount: 1 }] }] };
    const v = { entry: { id: 1, quality: "NQ", materias: [] }, sync_target: null, stats: { GTH: 100 }, native: { GTH: 100 } };
    let release!: (rows: unknown[]) => void;
    const pending = new Promise<unknown[]>((resolve) => { release = resolve; });
    mountEquipmentDetails({ rpc: () => pending, getBuild: () => ({ scenario: { job: "FSH" } }), getPreview: () => ({ items: { head: v }, items_info: { 1: g } }), meta: { jobs: {}, ui: { icons: {} } }, hideTooltip: () => {} });
    document.querySelector<HTMLButtonElement>("[data-inspect]")!.click();
    const dialog = document.querySelector<HTMLDialogElement>("#equipment-detail-dialog")!;
    const details = dialog.querySelector<HTMLDetailsElement>("details")!;
    details.open = true;
    details.querySelector<HTMLElement>("summary")!.focus();
    release([{ id: 2, icon: 2003 }]);
    await new Promise((resolve) => setTimeout(resolve, 0));
    return { expanded: dialog.querySelector<HTMLDetailsElement>("details")!.open, focused: document.activeElement === dialog.querySelector("summary"), open: dialog.open };
  });
  expect(result).toEqual({ expanded: true, focused: true, open: true });
});

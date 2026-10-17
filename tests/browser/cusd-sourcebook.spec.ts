import { test, expect } from './fixtures';

for (const prefix of ['', '/zh']) test(`CUSD source reader compares three sources for every topic ${prefix || 'en'}`, async ({ page }) => {
  await page.goto(prefix + '/work/sustainable-education');
  const reader = page.locator('.cusd-sourcebook'), controls = reader.locator('.cusd-topic-controls button');
  await expect(controls.first()).toBeEnabled();
  for (let i = 0; i < 4; i++) {
    await controls.nth(i).focus(); await page.keyboard.press('Enter');
    await expect(controls.nth(i)).toHaveAttribute('aria-pressed', 'true');
    const visible = reader.locator('.cusd-reading:visible');
    await expect(visible).toHaveCount(1); await expect(visible.locator('.cusd-passage')).toHaveCount(3);
    await expect(visible.locator('.cusd-locator')).toHaveCount(3);
    for (const link of await visible.locator('.cusd-reflection a').all()) await expect(link).toHaveAttribute('href', new RegExp('^' + prefix + '/work/'));
  }
  await controls.last().click(); await expect(reader.locator('.cusd-reading:visible')).toHaveCount(4);
  await controls.first().click(); await expect(reader.locator('.cusd-reading:visible')).toHaveCount(1);
  await expect(reader.locator('#cusd-reading-water')).toContainText(prefix ? '决定不采用堆肥处理方案' : 'deciding against composting');
  await expect(reader.locator('.cusd-source-timeline time').first()).toHaveAttribute('datetime', '2022-12-05');
});

test('Source references and cross-project reading paths resolve in both languages', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const prefix of ['', '/zh']) {
    await page.goto(prefix + '/work/sustainable-education');
    const reader = page.locator('.cusd-sourcebook');
    await reader.locator('.cusd-topic-controls button').first().click();
    await reader.locator('.cusd-reading:visible .cusd-locator').last().click();
    await expect(page).toHaveURL(/#cusd-original-fall$/); await expect(reader.locator('#cusd-original-fall')).toBeInViewport();
    const hrefs = await reader.locator('.cusd-reflection a').evaluateAll(nodes => nodes.map(n => n.getAttribute('href')!));
    for (const href of hrefs) { const result = await page.request.get(href.split('#')[0]); expect(result.ok()).toBe(true); await page.goto(href); await expect(page.locator(href.slice(href.indexOf('#')))).toHaveCount(1); }
  }
});

test('Quick navigation and the directory discover the original-work reader', async ({ page }) => {
  await page.goto('/zh'); await page.getByRole('link', { name: '快速导航', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: '想从哪里开始？' }); await dialog.getByRole('searchbox').fill('CUSD 原作对读');
  await dialog.locator('a[href="/zh/work/sustainable-education#cusd-sourcebook-title"]').click();
  await expect(page.locator('#cusd-sourcebook-title')).toBeInViewport();
  await page.goto('/zh/explore'); const search = page.locator('#content-library').getByRole('searchbox'); await search.fill('WASH');
  await expect(page.locator('#content-library a[href="/zh/work/sustainable-education"]')).toHaveCount(1);
});

test('Without JavaScript all source summaries and native source links remain readable', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false }); const page = await context.newPage();
  await page.goto('http://127.0.0.1:4173/zh/work/sustainable-education');
  await expect(page.locator('.cusd-reading:visible')).toHaveCount(4); await expect(page.locator('.cusd-passage:visible')).toHaveCount(12);
  await expect(page.locator('.cusd-topic-controls button').first()).toBeDisabled();
  await page.locator('.cusd-locator').first().click(); await expect(page.locator('#cusd-original-plan')).toBeInViewport(); await context.close();
});

test('Print includes all topics and source locations after an interactive selection', async ({ page }) => {
  await page.goto('/work/sustainable-education'); await page.locator('.cusd-topic-controls button').nth(2).click();
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('.cusd-reading:visible')).toHaveCount(4); await expect(page.locator('.cusd-passage:visible')).toHaveCount(12);
  await expect(page.locator('.cusd-originals')).toBeVisible(); await expect(page.locator('.cusd-topic-controls')).not.toBeVisible();
});

for (const width of [390, 768, 1440]) test(`Source reading reflows at ${width}px with enlarged text and both themes/languages`, async ({ page }) => {
  await page.setViewportSize({ width, height: 1000 }); await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  for (const prefix of ['', '/zh']) for (const theme of ['light', 'dark']) {
    await page.goto(prefix + '/work/sustainable-education'); await page.evaluate(t => { document.documentElement.dataset.theme = t; document.documentElement.style.fontSize = '125%'; }, theme);
    const reader = page.locator('.cusd-sourcebook'); await reader.locator('.cusd-topic-controls button').last().click();
    await reader.scrollIntoViewIfNeeded(); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    for (const node of await reader.locator('.cusd-passage').all()) expect(await node.evaluate(e => e.scrollWidth <= e.clientWidth + 1)).toBe(true);
    expect(await reader.locator('.cusd-passage').first().evaluate(e => getComputedStyle(e).animationName)).toBe('none');
  }
  expect(errors).toEqual([]);
});

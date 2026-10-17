import { test, expect } from './fixtures';

for (const prefix of ['', '/zh']) test(`Trace desk connects boundary, exception and invalid-input behaviour ${prefix || 'en'}`, async ({ page }) => {
  await page.goto(prefix + '/work/requirements-to-rules');
  const desk = page.locator('.trace-desk'), buttons = desk.locator('.trace-select button');
  await expect(buttons).toHaveCount(6);
  const routes = prefix ? ['常规复核', '常规复核', '例外复核', '常规复核', '先修正字段', '先修正字段'] : ['Standard review', 'Standard review', 'Exception review', 'Standard review', 'Correct the fields first', 'Correct the fields first'];
  for (let index = 0; index < routes.length; index++) {
    await buttons.nth(index).click();
    await expect(buttons.nth(index)).toHaveAttribute('aria-pressed', 'true');
    await expect(desk.locator('.trace-outcome strong')).toHaveText(routes[index]);
    await expect(desk.locator('.trace-documents > li')).toHaveCount(4);
  }
  await buttons.nth(1).focus(); await page.keyboard.press('Enter');
  await expect(desk.locator('.trace-current dd').first()).toHaveText('500');
  await desk.locator('summary').click();
  await expect(desk.locator('table').last().locator('tbody tr')).toHaveCount(6);
  await expect(desk.locator('tr[data-selected]')).toContainText(routes[1]);
  const guide = page.locator('.reading-guide'); await guide.getByRole('link', { name: prefix ? /需求追踪台/ : /Trace desk/ }).click();
  await expect(page).toHaveURL(/#requirements-trace-title$/);
  await expect.poll(() => page.locator('#requirements-trace-title').evaluate(e => e.getBoundingClientRect().top >= document.querySelector('.reading-guide')!.getBoundingClientRect().bottom - 2)).toBe(true);
});

for (const prefix of ['', '/zh']) test(`CUSD process reader selects one perspective and preserves team/individual context ${prefix || 'en'}`, async ({ page }) => {
  await page.goto(prefix + '/work/sustainable-education'); const desk = page.locator('.systems-process');
  await expect(desk.locator('.systems-process-pages article:visible')).toHaveCount(1);
  await desk.locator('.process-stages button').nth(2).focus(); await page.keyboard.press('Enter');
  const active = desk.locator('.systems-process-pages article:visible');
  await expect(active).toHaveCount(1); await expect(active).toContainText('SYSEN 5190');
  await expect(active).toContainText(prefix ? '配置管理' : 'Configuration management');
  await desk.locator('.process-stages button').nth(3).click();
  await expect(desk.locator('.process-handoff:visible')).toContainText(prefix ? '实际需求' : 'still address the need');
});

for (const prefix of ['', '/zh']) test(`Case comparison switches all three columns and links to their material guides ${prefix || 'en'}`, async ({ page }) => {
  await page.goto(prefix + '/work'); const desk = page.locator('.case-comparison');
  for (let index = 0; index < 4; index++) {
    await desk.locator('.case-lenses button').nth(index).click();
    await expect(desk.locator('.comparison-perspective:visible')).toHaveCount(1);
    await expect(desk.locator('.comparison-perspective:visible article')).toHaveCount(3);
  }
  const links = desk.locator('.comparison-perspective:visible a');
  await expect(links.nth(1)).toHaveAttribute('href', prefix + '/work/requirements-to-rules#case-materials-title');
  await links.nth(1).click(); await expect(page.locator('.case-materials .material-cards > a')).toHaveCount(3);
  await expect(page.locator('.case-materials .material-cards > a').first()).toHaveAttribute('href', prefix + '/cv/' + (prefix ? 'chinese' : 'english'));
  await page.locator('.comparison-return').click(); await expect(page).toHaveURL(new RegExp(prefix + '/work#case-comparison-title$'));
});

test('Quick navigation discovers the comparison and the new case desks', async ({ page }) => {
  await page.goto('/zh');
  for (const [query, href] of [['需求追踪台', '/zh/work/requirements-to-rules#requirements-trace-title'], ['CUSD 过程阅览', '/zh/work/sustainable-education#systems-process-title'], ['三个案例的方法对照', '/zh/work#case-comparison-title']]) {
    await page.getByRole('link', { name: '快速导航', exact: true }).click(); const dialog = page.getByRole('dialog', { name: '想从哪里开始？' });
    await dialog.getByRole('searchbox').fill(query); const link = dialog.locator(`a[href="${href}"]`); await expect(link).toHaveCount(1); await link.focus(); await page.keyboard.press('Enter'); await expect(dialog).not.toBeVisible();
    await expect(page.locator(href.slice(href.indexOf('#')))).toBeInViewport();
  }
});

test('All case material links resolve to real local pages and headings in both languages', async ({ page }) => {
  for (const prefix of ['', '/zh']) for (const route of ['kopi-and-co', 'requirements-to-rules', 'sustainable-education']) {
    await page.goto(prefix + '/work/' + route);
    const hrefs = await page.locator('.case-materials .material-cards > a').evaluateAll(nodes => nodes.map(n => n.getAttribute('href')!));
    for (const href of hrefs) { const response = await page.request.get(href.split('#')[0]); expect(response.ok()).toBe(true); await page.goto(href); const fragment = new URL(page.url()).hash; if (fragment) await expect(page.locator(fragment)).toHaveCount(1); }
  }
});

test('No-script readers retain all comparison perspectives, CUSD notes and the acceptance reference', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false }); const page = await context.newPage();
  await page.goto('http://127.0.0.1:4173/zh/work'); await expect(page.locator('.comparison-perspective:visible')).toHaveCount(4);
  await page.goto('http://127.0.0.1:4173/zh/work/sustainable-education'); await expect(page.locator('.systems-process-pages article:visible')).toHaveCount(4);
  await page.goto('http://127.0.0.1:4173/zh/work/requirements-to-rules'); await expect(page.locator('.trace-select button').first()).toBeDisabled();
  await page.locator('.case-desk-details summary').click(); await expect(page.locator('.trace-tables table').last().locator('tbody tr')).toHaveCount(6);
  await expect(page.locator('.case-materials a').last()).toHaveAttribute('href', '/zh/work#case-comparison-title'); await context.close();
});

test('Print exposes every process page, comparison and closed acceptance reference', async ({ page }) => {
  await page.goto('/work'); await page.emulateMedia({ media: 'print' }); await expect(page.locator('.comparison-perspective:visible')).toHaveCount(4);
  await page.goto('/work/sustainable-education'); await expect(page.locator('.systems-process-pages article:visible')).toHaveCount(4);
  await page.goto('/work/requirements-to-rules'); await expect(page.locator('.trace-tables')).toBeVisible(); await expect(page.locator('.trace-tables table').last()).toBeVisible();
  await expect(page.locator('.trace-select')).not.toBeVisible(); await expect(page.locator('.reading-guide')).not.toBeVisible();
});

for (const width of [390, 768, 1440]) test(`Case desks fit ${width}px in both languages/themes with enlarged text and reduced motion`, async ({ page }) => {
  await page.setViewportSize({ width, height: 950 }); await page.emulateMedia({ reducedMotion: 'reduce' }); const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  for (const prefix of ['', '/zh']) for (const theme of ['light', 'dark']) for (const route of ['/work', '/work/requirements-to-rules', '/work/sustainable-education', '/work/kopi-and-co']) {
    await page.goto(prefix + route); await page.evaluate(t => { document.documentElement.dataset.theme = t; document.documentElement.style.fontSize = '125%'; }, theme);
    const desk = page.locator(route === '/work' ? '.case-comparison' : route.endsWith('requirements-to-rules') ? '.trace-desk' : route.endsWith('sustainable-education') ? '.systems-process' : '.case-materials');
    await desk.scrollIntoViewIfNeeded(); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${prefix}${route} ${theme}`).toBe(true);
    if (route.endsWith('requirements-to-rules')) { await desk.locator('summary').click(); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${prefix}${route} ${theme}`).toBe(true); }
  }
  expect(errors).toEqual([]);
});

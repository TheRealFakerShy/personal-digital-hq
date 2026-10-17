import { test, expect } from './fixtures';
import { progressDraft, progressErrors, progressPresets, progressSnapshot } from '../../lib/project-progress';

test('Earned-value calculations distinguish low spend from progress and handle boundaries', () => {
  expect(progressSnapshot(progressPresets[0].values)).toMatchObject({ cv: 5, sv: -30, cpi: 1.2, spi: .5 });
  expect(progressSnapshot(progressPresets[1].values)).toMatchObject({ cv: -20, sv: 0, cpi: .75, spi: 1 });
  expect(progressSnapshot(progressPresets[2].values)).toMatchObject({ cv: 10, sv: 15, spi: 1.25 });
  expect(progressSnapshot({ planned: 0, earned: 0, actual: 0 })).toMatchObject({ cpi: null, spi: null });
  expect(progressSnapshot({ planned: 100, earned: 100, actual: 200 })).toMatchObject({ cv: -100, sv: 0, cpi: .5, spi: 1 });
  expect(progressSnapshot({ planned: 0, earned: 25, actual: 0 })).toMatchObject({ cpi: null, spi: null, cv: 25, sv: 25 });
  for (const value of [-1, Infinity, NaN, 101]) expect(() => progressSnapshot({ planned: value, earned: 0, actual: 0 })).toThrow(RangeError);
  for (const value of ['', '-1', '1e2', '1.234', '201']) expect(progressErrors({ ...progressDraft(progressPresets[0].values), actual: value })).toEqual(['actual']);
  expect(progressErrors({ planned: '100.00', earned: '25.5', actual: '200' })).toEqual([]);
});

for (const prefix of ['', '/zh']) test(`Progress desk supports presets, editing, pinning, validation and reset ${prefix || 'en'}`, async ({ page }) => {
  await page.goto(prefix + '/work/service-planning'); const lab = page.locator('.progress-lab'), presets = lab.locator('.progress-presets button');
  await expect(lab.locator('.progress-metrics dd')).toHaveText(['5', '-30', '1.20', '0.50']);
  await lab.locator('.progress-actions button').first().click(); await expect(lab.locator('.progress-comparison tbody tr')).toHaveCount(7);
  await presets.nth(1).focus(); await page.keyboard.press('Enter');
  await expect(lab.locator('.progress-metrics dd')).toHaveText(['-20', '0', '0.75', '1.00']);
  await expect(lab.locator('.progress-comparison tbody tr').first().locator('td')).toHaveText(['60', '60']);
  await expect(lab.locator('.progress-comparison tbody tr').nth(1).locator('td')).toHaveText(['30', '60']);
  await lab.locator('#progress-actual').fill('0'); await expect(lab.locator('.progress-metrics dd').nth(2)).toHaveText('—');
  await lab.locator('#progress-earned').fill(''); await expect(lab.getByRole('alert')).toBeVisible(); await expect(lab.locator('.progress-results')).toHaveCount(0); await expect(lab.locator('#progress-earned')).toHaveAttribute('aria-invalid', 'true');
  await lab.locator('#progress-earned').fill('100'); await lab.locator('#progress-planned').fill('100'); await lab.locator('#progress-actual').fill('200');
  await expect(lab.locator('.progress-metrics dd')).toHaveText(['-100', '0', '0.50', '1.00']);
  expect(await lab.locator('.progress-bar-actual').evaluate(e => Math.abs(e.querySelector('i')!.getBoundingClientRect().width - e.querySelector('div')!.clientWidth))).toBeLessThan(1);
  await lab.locator('.progress-actions button').last().click(); await expect(lab.locator('.progress-comparison')).toHaveCount(0); await expect(presets.first()).toHaveAttribute('aria-pressed', 'true');
  await presets.last().click(); await expect(lab.locator('.progress-metrics dd')).toHaveText(['0', '0', '—', '—']);
});

for (const prefix of ['', '/zh']) test(`Archive discovery, source entry and reading-list continuity ${prefix || 'en'}`, async ({ page }) => {
  for (const route of ['', '/about']) { await page.goto(prefix + route); const archive = page.locator('.course-archive'); await expect(archive.locator('a')).toHaveCount(3); await archive.locator('a').last().click(); await expect(page).toHaveURL(new RegExp(prefix + '/work/service-planning$')); }
  await page.getByRole('button', { name: /^(Save for later|稍后阅读):/ }).first().click(); await page.goto(prefix + '/explore#reading-list'); await expect(page.locator('#reading-list li[data-saved]')).toContainText(prefix ? '服务、范围与成本' : 'Service, scope & cost');
  await page.goto(prefix + '/work#project-service'); await expect(page.locator('#project-service')).toHaveAttribute('open', ''); await page.locator('#project-service .fieldbook-source-note a').click(); await expect(page).toHaveURL(/#service-contribution-title$/); await expect(page.locator('#service-contribution-title')).toBeInViewport();
  const guide = page.locator('.reading-guide'); await guide.locator('a[href="#progress-lab-title"]').click(); await expect(page.locator('#progress-lab-title')).toBeInViewport();
});

test('The progress desk is searchable in quick navigation and the content directory', async ({ page }) => {
  await page.goto('/zh'); await page.getByRole('link', { name: '快速导航', exact: true }).click(); const dialog = page.getByRole('dialog', { name: '想从哪里开始？' });
  await dialog.getByRole('searchbox').fill('项目进展对照台'); await dialog.locator('a[href="/zh/work/service-planning#progress-lab-title"]').click(); await expect(page.locator('#progress-lab-title')).toBeInViewport();
  await page.goto('/zh/explore#content-library'); await page.locator('#content-library').getByRole('searchbox').fill('挣值'); await expect(page.locator('#content-library a[href="/zh/work/service-planning"]')).toHaveCount(1);
});

test('No-script and print preserve the default calculation and source context', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, reducedMotion: 'reduce' }); const page = await context.newPage(); await page.goto('http://127.0.0.1:4173/zh/work/service-planning');
  await expect(page.locator('.progress-metrics dd')).toHaveText(['5', '-30', '1.20', '0.50']); await expect(page.locator('#progress-earned')).toBeDisabled(); await expect(page.locator('.service-sources')).toContainText('Part 5'); await context.close();
  const live = await browser.newPage(); await live.goto('http://127.0.0.1:4173/work/service-planning'); await live.locator('.progress-actions button').first().click(); await live.emulateMedia({ media: 'print' }); await expect(live.locator('.progress-comparison table')).toBeVisible(); await expect(live.locator('.progress-inputs')).not.toBeVisible(); await expect(live.locator('.service-sources')).toBeVisible(); await live.close();
});

for (const width of [390, 768, 1440]) test(`Service and archive reflow at ${width}px in both languages/themes with enlarged text`, async ({ page }) => {
  await page.setViewportSize({ width, height: 1000 }); await page.emulateMedia({ reducedMotion: 'reduce' }); const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  for (const prefix of ['', '/zh']) for (const theme of ['light', 'dark']) for (const route of ['/work/service-planning', '/about', '']) {
    await page.goto(prefix + route); await page.evaluate(t => { document.documentElement.dataset.theme = t; document.documentElement.style.fontSize = '125%'; }, theme);
    if (route.includes('service-planning')) { await page.locator('.progress-actions button').first().click(); await page.locator('#progress-actual').fill('200'); await page.locator('.progress-comparison').scrollIntoViewIfNeeded(); }
    else await page.locator('.course-archive').scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${prefix}${route} ${theme}`).toBe(true);
  }
  expect(errors).toEqual([]);
});

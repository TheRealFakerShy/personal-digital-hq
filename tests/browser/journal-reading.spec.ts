import { test, expect } from './fixtures';
import { lifeNotes } from '../../lib/life-notes';
import { filterJournal } from '../../lib/journal-filter';

test('Journal search covers both languages and body text while respecting topics', () => {
  expect(filterJournal(lifeNotes, 'all', '苹果 API').map(n => n.motif)).toEqual(['tools']);
  expect(filterJournal(lifeNotes, 'learning', 'APPLE').map(n => n.motif)).toEqual(['tools']);
  expect(filterJournal(lifeNotes, 'design', '苹果')).toHaveLength(0);
  expect(filterJournal(lifeNotes, 'all', 'not-a-real-note')).toHaveLength(0);
  expect(filterJournal(lifeNotes, 'all', '   ')).toHaveLength(lifeNotes.length);
});

for (const prefix of ['', '/zh']) test(`Journal filters, full-text search, date order and reset ${prefix || 'en'}`, async ({ page }) => {
  await page.goto(prefix + '/life'); const journal = page.locator('.journal-browser'), search = journal.getByRole('searchbox');
  await expect(journal.locator('.journal-card:visible')).toHaveCount(lifeNotes.length);
  await search.fill('苹果 API'); await expect(journal.locator('.journal-card:visible')).toHaveCount(1);
  await expect(journal.locator('.journal-card:visible')).toHaveAttribute('href', prefix + '/life/notes/small-tools-from-familiar-interests');
  await journal.locator('.journal-topics button').last().click(); await expect(journal.locator('.journal-empty')).toBeVisible();
  await journal.locator('.journal-empty button').click(); await expect(search).toHaveValue(''); await expect(journal.locator('.journal-card:visible')).toHaveCount(lifeNotes.length);
  await journal.locator('#journal-order').selectOption('oldest'); await expect(journal.locator('.journal-card:visible').first()).toHaveAttribute('href', prefix + '/life/notes/singapore-on-foot');
  await journal.locator('.journal-topics button').nth(2).focus(); await page.keyboard.press('Enter'); await expect(journal.locator('.journal-card:visible')).toHaveCount(filterJournal(lifeNotes, 'learning', '').length);
});

for (const prefix of ['', '/zh']) test(`Paragraph sharing preserves a valid fragment and retains clipboard fallback ${prefix || 'en'}`, async ({ page }) => {
  const path = prefix + '/life/notes/small-tools-from-familiar-interests';
  await page.goto(path); await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (value: string) => { document.body.dataset.copied = value; } } }));
  await page.locator('.note-permalink[href="#note-paragraph-4"]').click(); await expect(page).toHaveURL(/#note-paragraph-4$/);
  await page.getByRole('button', { name: prefix ? '复制链接' : 'Copy link', exact: true }).click();
  await expect(page.locator('body')).toHaveAttribute('data-copied', 'https://www.ronaldoli.com' + path + '#note-paragraph-4');
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async () => { throw Error('denied'); } } }));
  await page.getByRole('button', { name: prefix ? '复制链接' : 'Copy link', exact: true }).click(); await expect(page.getByRole('textbox', { name: prefix ? '文章链接' : 'Article link', exact: true })).toHaveValue('https://www.ronaldoli.com' + path + '#note-paragraph-4');
});

test('Long-case sharing keeps existing chapters and ignores nonexistent fragments', async ({ page }) => {
  await page.goto('/zh/work/sustainable-education#cusd-lifecycle-title');
  await page.evaluate(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (value: string) => { document.body.dataset.copied = value; } } }));
  await page.getByRole('button', { name: '复制链接', exact: true }).click(); await expect(page.locator('body')).toHaveAttribute('data-copied', 'https://www.ronaldoli.com/zh/work/sustainable-education#cusd-lifecycle-title');
  await page.evaluate(() => { history.replaceState(null, '', '#missing-chapter'); });
  await page.getByRole('button', { name: '复制链接', exact: true }).click(); await expect(page.locator('body')).toHaveAttribute('data-copied', 'https://www.ronaldoli.com/zh/work/sustainable-education');
});

test('The personal report distinguishes experience and projections, and the tools note is discoverable', async ({ page }) => {
  for (const prefix of ['', '/zh']) {
    await page.goto(prefix + '/work/sustainable-education'); const report = page.locator('.cusd-lifecycle'); await expect(report.locator('li')).toHaveCount(6);
    await expect(report.locator('li').nth(2)).toContainText(prefix ? '当时的工作' : 'Work at the time'); await expect(report.locator('li').nth(3)).toContainText(prefix ? '后续阶段推演' : 'Later-stage projection');
    await page.locator('.reading-guide a[href="#cusd-lifecycle-title"]').click(); await expect(page.locator('#cusd-lifecycle-title')).toBeInViewport();
  }
  await page.goto('/zh'); await page.getByRole('link', { name: '快速导航', exact: true }).click(); const dialog = page.getByRole('dialog', { name: '想从哪里开始？' }); await dialog.getByRole('searchbox').fill('Vibe Coding');
  await dialog.locator('a[href="/zh/life/notes/small-tools-from-familiar-interests"]').click(); await expect(page.locator('.note-hero')).toContainText('想做个小工具');
  await page.getByRole('button', { name: /^稍后阅读:/ }).click(); await page.goto('/zh/explore#reading-list'); await expect(page.locator('#reading-list li[data-saved]')).toContainText('想做个小工具');
  await page.locator('#content-library').getByRole('searchbox').fill('Vibe Coding'); await expect(page.locator('#content-library a[href="/zh/life/notes/small-tools-from-familiar-interests"]')).toHaveCount(1);
});

test('No-script notes keep native paragraph links; print reveals all filtered cards', async ({ browser, page }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, reducedMotion: 'reduce' }); const plain = await context.newPage();
  await plain.goto('http://127.0.0.1:4173/zh/life'); await expect(plain.locator('.journal-card:visible')).toHaveCount(lifeNotes.length); await expect(plain.locator('#journal-search')).toBeDisabled();
  await plain.goto('http://127.0.0.1:4173/zh/life/notes/small-tools-from-familiar-interests'); await plain.locator('.note-permalink[href="#note-paragraph-3"]').click(); await expect(plain.locator('#note-paragraph-3')).toBeInViewport(); await context.close();
  await page.goto('/life'); await page.locator('#journal-search').fill('Apple'); await expect(page.locator('.journal-card:visible')).toHaveCount(1); await page.emulateMedia({ media: 'print' }); await expect(page.locator('.journal-card:visible')).toHaveCount(lifeNotes.length); await expect(page.locator('.journal-controls')).not.toBeVisible();
});

for (const width of [390, 768, 1440]) test(`Journal and source additions reflow at ${width}px with enlarged text in both languages/themes`, async ({ page }) => {
  await page.setViewportSize({ width, height: 1000 }); await page.emulateMedia({ reducedMotion: 'reduce' }); const errors: string[] = []; page.on('pageerror', error => errors.push(error.message));
  for (const prefix of ['', '/zh']) for (const theme of ['light', 'dark']) for (const route of ['/life', '/life/notes/small-tools-from-familiar-interests', '/work/sustainable-education#cusd-lifecycle-title']) {
    await page.goto(prefix + route); await page.evaluate(t => { document.documentElement.dataset.theme = t; document.documentElement.style.fontSize = '125%'; }, theme);
    if (route === '/life') await page.locator('.journal-controls').scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${prefix}${route} ${theme}`).toBe(true);
  }
  expect(errors).toEqual([]);
});

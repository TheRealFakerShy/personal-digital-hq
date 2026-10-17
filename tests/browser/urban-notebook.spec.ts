import { test, expect } from './fixtures';
import { bikeScenarios, enumerateBikePlans, evaluateBikePlan, minimumBikeMoves, moveBike } from '../../lib/bike-balance';

const stationCounts = (page: import('@playwright/test').Page) => page.locator('.bike-station header > strong');
test('The three-station model preserves inventory, respects docks and checks every feasible allocation', () => {
  expect(evaluateBikePlan([7, 1, 4], bikeScenarios[0])).toMatchObject({ afterRentals: [6, 0, 2], afterReturns: [8, 0, 4], rentalGap: 5, returnGap: 2 });
  expect(moveBike([7, 1, 4], [8, 8, 8], 0, 1)).toEqual([6, 2, 4]);
  for (const [allocation, from, to] of [[[0, 8, 4], 0, 1], [[0, 8, 4], 2, 1], [[7, 1, 4], 1, 1], [[7, 1, 4], -1, 1], [[7, 1, 4], 0, 3], [[7, 1, 4], .5, 1]] as const) expect(moveBike(allocation, [8, 8, 8], from, to)).toBeNull();
  for (const [index, scenario] of bikeScenarios.entries()) {
    const plans = enumerateBikePlans(scenario); expect(plans).toHaveLength(61); expect(new Set(plans.map(p => p.allocation.join(','))).size).toBe(61);
    expect(plans[0]).toMatchObject([{ gap: 0, moves: 5 }, { gap: 0, moves: 3 }, { gap: 6, moves: 0 }][index]);
    for (const plan of plans) {
      expect(plan.allocation.reduce((n, x) => n + x, 0)).toBe(12); const result = evaluateBikePlan(plan.allocation, scenario);
      expect(result.afterReturns.reduce((n, x) => n + x, 0)).toBe(12 - result.rented.reduce((n, x) => n + x, 0) + result.accepted.reduce((n, x) => n + x, 0));
      for (const values of [plan.allocation, result.afterRentals, result.afterReturns]) for (const [i, n] of values.entries()) { expect(Number.isInteger(n)).toBe(true); expect(n).toBeGreaterThanOrEqual(0); expect(n).toBeLessThanOrEqual(scenario.capacity[i]); }
      for (let from = 0; from < 3; from++) for (let to = 0; to < 3; to++) { const next = moveBike(plan.allocation, scenario.capacity, from, to); if (next) expect(next.reduce((n, x) => n + x, 0)).toBe(12); }
      expect(minimumBikeMoves(scenario.initial, plan.allocation)).toBe(plan.moves);
    }
  }
});

for (const prefix of ['', '/zh']) test(`Rebalance, undo and inspect rentals and returns ${prefix || 'en'}`, async ({ page }) => {
  await page.goto(prefix + '/work/urban-systems'); const lab = page.locator('.bike-lab'), move = lab.getByRole('button', { name: prefix ? '调 1 辆' : 'Move one bike', exact: true });
  await expect(stationCounts(page)).toHaveText(['7/ 8', '1/ 8', '4/ 8']);
  for (let i = 0; i < 5; i++) await move.click();
  await expect(stationCounts(page)).toHaveText(['2/ 8', '6/ 8', '4/ 8']); await expect(lab.locator('.bike-score > div > strong').first()).toHaveText('0'); await expect(lab.locator('.bike-score > div > strong').nth(1)).toHaveText('0');
  await lab.getByRole('button', { name: prefix ? '撤销上一步' : 'Undo last step', exact: true }).click(); await expect(stationCounts(page)).toHaveText(['3/ 8', '5/ 8', '4/ 8']); await expect(lab.locator('.bike-score > div > strong').first()).toHaveText('1');
  await move.focus(); await page.keyboard.press('Enter'); await lab.locator('.bike-phases button').nth(1).click(); await expect(stationCounts(page)).toHaveText(['1/ 8', '0/ 8', '2/ 8']); await expect(move).toBeDisabled();
  await lab.locator('.bike-phases button').nth(2).click(); await expect(stationCounts(page)).toHaveText(['5/ 8', '0/ 8', '4/ 8']);
  await lab.getByRole('button', { name: prefix ? '重置计划' : 'Reset plan', exact: true }).click(); await expect(stationCounts(page)).toHaveText(['7/ 8', '1/ 8', '4/ 8']); await expect(lab.getByRole('button', { name: prefix ? '撤销上一步' : 'Undo last step', exact: true })).toBeDisabled();
});

test('Reference plans, capacity pressure, same-station and full-station guards stay explicit', async ({ page }) => {
  await page.goto('/zh/work/urban-systems'); const lab = page.locator('.bike-lab'), move = lab.getByRole('button', { name: '调 1 辆', exact: true });
  await lab.getByRole('combobox', { name: '调入站', exact: true }).selectOption('0'); await expect(move).toBeDisabled(); await expect(lab.locator('.bike-help')).toContainText('不同');
  await lab.getByRole('combobox', { name: '调出站', exact: true }).selectOption('1'); await move.click(); await expect(move).toBeDisabled(); await expect(lab.locator('.bike-help')).toContainText('没有可调车辆'); await lab.getByRole('combobox', { name: '调出站', exact: true }).selectOption('2'); await expect(move).toBeDisabled(); await expect(lab.locator('.bike-help')).toContainText('已满');
  await lab.locator('.bike-scenarios button').nth(1).click(); await lab.getByRole('button', { name: '载入参考计划', exact: true }).click(); await expect(lab.locator('.bike-score > div > strong').first()).toHaveText('0'); await expect(lab.locator('.bike-score > div > strong').nth(1)).toHaveText('0'); await expect(lab.locator('.bike-score > div > strong').last()).toHaveText('3辆次');
  await lab.locator('.bike-scenarios button').last().click(); await lab.getByRole('button', { name: '载入参考计划', exact: true }).click(); await expect(lab.locator('.bike-score > div > strong').nth(1)).toHaveText('6'); await expect(lab.locator('.bike-score > div > strong').last()).toHaveText('0辆次');
});

for (const prefix of ['', '/zh']) test(`New notebook, source notes, life connections and saved discovery connect ${prefix || 'en'}`, async ({ page }) => {
  await page.goto(prefix + '/work'); await page.locator('.urban-entry a').click(); await expect(page).toHaveURL(/\/work\/urban-systems$/); await expect(page.locator('.urban-story')).toContainText('6800');
  await page.getByRole('button', { name: /^(Save for later|稍后阅读):/ }).first().click();
  await page.goto(prefix + '/explore#reading-list'); await expect(page.locator('#reading-list li[data-saved]')).toContainText(prefix ? '城市里的系统' : 'Cities as systems');
  await page.goto(prefix + '/life/notes/singapore-on-foot'); await expect(page.locator('.note-postscript time')).toHaveAttribute('dateTime', '2026-10-17'); await page.locator('.note-connections a').first().click(); await expect(page).toHaveURL(/#urban-greenway-title$/); await expect(page.locator('#urban-greenway-title')).toBeInViewport();
  await page.goto(prefix + '/work#project-citi-bike'); await expect(page.locator('#project-citi-bike')).toHaveAttribute('open', ''); await expect(page.locator('#project-citi-bike')).toContainText('6800'); await expect(page.locator('.fieldbook-source-note')).toHaveCount(4);
});

test('No-script and print readers retain source context and the complete default station table', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false }); const page = await context.newPage(); await page.goto('http://127.0.0.1:4173/zh/work/urban-systems');
  await expect(page.locator('.bike-controls button').first()).toBeDisabled(); await page.locator('.bike-method summary').click(); await expect(page.locator('.bike-method tbody tr')).toHaveCount(3); await expect(page.locator('.urban-sources')).toContainText('17 May 2023'); await context.close();
  const live = await browser.newPage(); await live.goto('http://127.0.0.1:4173/work/urban-systems'); await live.emulateMedia({ media: 'print' }); await expect(live.locator('.bike-method table')).toBeVisible(); await expect(live.locator('.bike-controls')).not.toBeVisible(); await expect(live.locator('.reading-guide')).not.toBeVisible(); await live.close();
});

test('Global city discovery copy is consistent in the Life index, invitation and linked notes', async ({ page }) => {
  for (const prefix of ['', '/zh']) {
    await page.goto(prefix + '/life'); await expect(page.locator('.journal-index a').nth(1)).toContainText(prefix ? '全球' : 'Worldwide'); await expect(page.locator('.city-invitation')).toContainText(prefix ? '全球' : 'worldwide');
    await page.goto(prefix + '/life/notes/a-grey-sky-and-a-longer-question'); await expect(page.locator('.note-city-link')).toContainText(prefix ? '全球' : 'worldwide');
    await page.goto(prefix + '/life/notes/one-centimetre-short'); await expect(page.locator('.note-postscript')).toContainText(prefix ? '30 厘米' : '30 cm');
  }
});

for (const width of [390, 768, 1440]) test(`Urban and expanded reading surfaces fit ${width}px with enlarged text and reduced motion`, async ({ page }) => {
  await page.setViewportSize({ width, height: 1000 }); await page.emulateMedia({ reducedMotion: 'reduce' }); const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
  for (const prefix of ['', '/zh']) for (const theme of ['light', 'dark']) for (const route of ['/work/urban-systems', '/work#project-citi-bike', '/life/notes/interfaces-worth-using']) {
    await page.goto(prefix + route); await page.evaluate(t => { document.documentElement.dataset.theme = t; document.documentElement.style.fontSize = '125%'; }, theme);
    if (route.endsWith('urban-systems')) { await page.locator('.bike-method summary').click(); await page.locator('.bike-lab').scrollIntoViewIfNeeded(); }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${prefix}${route} ${theme}`).toBe(true);
  }
  expect(errors).toEqual([]);
});

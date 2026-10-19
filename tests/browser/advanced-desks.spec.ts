import { test, expect } from "@playwright/test";
import { defaultPitState, pitCsv, pitDeskLink, pitFutures, pitMatrix, pitPlans, pitResponses, pitLink, readPitLink, validPitState } from "../../lib/pit-wall";
import { deliveryBaseline, deliveryCsv, deliveryPresets, deliverySchedule } from "../../lib/delivery-sequence";
import { fishingReview, fishingReviewCsv, validReviewDay } from "../../lib/fishing-review";
import type { FishingEntry } from "../../lib/fishing-notebook";
import { decodeStrategyState } from "../../lib/strategy-model";
import { csvRow } from "../../lib/csv-row";
import { readingItem } from "../../lib/reading-catalogue";
import { discussionPath } from "../../lib/community";
import { windowFish } from "../../lib/fishing-windows";

test('@logic critical-path exercise changes finish only after float is consumed', () => {
  const base = deliverySchedule(deliveryBaseline); expect(base.duration).toBe(12); expect(base.critical).toEqual(['scope', 'interface', 'test', 'rehearse', 'release']);
  expect(base.rows.find(row => row.id === 'site')!.float).toBe(2);
  expect(deliverySchedule({ ...deliveryBaseline, site: 5 }).duration).toBe(12);
  expect(deliverySchedule({ ...deliveryBaseline, site: 6 }).duration).toBe(13);
  expect(deliveryPresets.map(p => deliverySchedule(p.values).duration)).toEqual([12, 14, 10, 14]);
  const joined = deliverySchedule({ ...deliveryBaseline, site: 5 }); expect(joined.critical).toContain('site'); expect(joined.critical).toContain('interface');
});
test('@logic critical-path forward/backward passes retain precedence and a common finish across many durations', () => {
  for (let site = 1; site <= 20; site++) for (let brief = 1; brief <= 20; brief++) {
    const result = deliverySchedule({ ...deliveryBaseline, site, brief });
    // Independently enumerate the three source-to-sink chains for this fixed graph.
    expect(result.duration).toBe(Math.max(2 + 5 + 2 + 2 + 1, 2 + site + 2 + 2 + 1, 2 + brief + 2 + 1));
    for (const row of result.rows) { expect(row.float).toBeGreaterThanOrEqual(0); expect(row.lateFinish - row.finish).toBe(row.float); for (const id of row.after) expect(row.start).toBeGreaterThanOrEqual(result.rows.find(r => r.id === id)!.finish); }
  }
  for (const bad of [0, -1, NaN, Infinity, 1.5, 21]) expect(() => deliverySchedule({ ...deliveryBaseline, scope: bad })).toThrow();
  expect(deliveryCsv(deliveryBaseline, 'zh')).toContain('确认范围与验收条件');
});
test('@logic pit-wall matrix agrees with the closed-form sum and same-condition regret', () => {
  const state = defaultPitState(), matrix = pitMatrix(state);
  for (const row of matrix) for (const cell of row.outcomes) {
    const p = row.plan === 'stay' ? null : pitResponses[cell.future][row.plan];
    const value = p ? state.pit - state.laps * (p.pace - p.traffic) - p.trend * state.laps * (state.laps - 1) / 2 : 0;
    expect(cell.seconds).toBeCloseTo(value, 10);
    expect(cell.regret).toBeCloseTo(value - Math.min(...matrix.map(other => other.outcomes.find(c => c.future === cell.future)!.seconds)), 10);
  }
  expect(matrix.filter(row => row.recommended).length).toBeGreaterThan(0);
});
test('@logic pit-wall single-future and boundary cases never invent probabilities or negative regret', () => {
  for (const laps of [5, 22, 40]) for (const pit of [10, 20.5, 35]) for (const future of pitFutures) {
    const matrix = pitMatrix({ ...defaultPitState(), laps, pit, futures: [future] });
    const best = Math.min(...matrix.map(row => row.outcomes[0].seconds));
    for (const row of matrix) { expect(row.maxRegret).toBeGreaterThanOrEqual(0); expect(row.recommended).toBe(Math.abs(row.outcomes[0].seconds - best) < 1e-9); expect(row.recommended && row.dominated).toBe(false); }
  }
  for (const changes of [{ laps: 0 }, { laps: 5.5 }, { pit: 20.1 }, { pit: Infinity }, { futures: [] }, { futures: ['clear', 'clear'] }, { futures: ['other'] }, { plan: 'other' }]) expect(validPitState({ ...defaultPitState(), ...changes } as never)).toBe(false);
});
test('@logic pit-wall sharing rejects partial, duplicate and foreign settings and preserves the original desk inputs', () => {
  for (const plan of pitPlans) { const state = { ...defaultPitState(), plan, pit: 20.5 }; expect(readPitLink(pitLink(state))).toEqual(state); }
  const hash = pitLink(defaultPitState());
  for (const bad of [hash + '&v=1', hash + '&extra=1', hash.replace('laps=22', 'laps='), hash.replace('v=1', 'v=2'), hash.replace('loss=20', 'loss=NaN'), hash.replace('futures=clear%2Ctraffic%2Cfade', 'futures=clear%2Cclear'), '#pit=' + 'x'.repeat(600)]) expect(readPitLink(bad)).toBeNull();
  for (const future of pitFutures) { const link = pitDeskLink(defaultPitState(), future, 'steady'), inputs = decodeStrategyState(link.slice(link.indexOf('#')))!.current; expect(inputs).toMatchObject({ gap: 3, pit: 20, laps: 22, ...pitResponses[future].steady }); }
  expect(pitCsv(defaultPitState(), 'zh').split('\n').filter(line => line.startsWith('"')).length).toBe(9);
});
test('@logic fishing review uses inclusive UTC dates and counts entries rather than attempts', () => {
  const fish = windowFish[0].id, other = windowFish[1].id;
  const entries: FishingEntry[] = [
    { id: 'one', fish, at: '2026-10-18T23:59:59.000Z', outcome: 'setup', note: '前置' },
    { id: 'two', fish, at: '2026-10-19T00:00:00.000Z', outcome: 'slipped', note: '' },
    { id: 'three', fish: other, at: '2026-10-19T23:59:59.000Z', outcome: 'caught', note: 'caught' },
  ];
  const snapshot = JSON.stringify(entries), result = fishingReview(entries, '2026-10-19', '2026-10-19')!;
  expect(result.count).toBe(2); expect(result.notes).toBe(1); expect(result.days).toEqual([{ day: '2026-10-19', count: 2 }]); expect(result.outcomes.reduce((n, row) => n + row.count, 0)).toBe(2); expect(result.fish.length).toBe(2);
  expect(fishingReview(entries, '', '2026-10-18')!.count).toBe(1); expect(fishingReview([], '', '')!.count).toBe(0); expect(JSON.stringify(entries)).toBe(snapshot);
  expect(fishingReviewCsv(entries, '', '', 'zh')).toContain('not attempts or catch rates');
});
test('@logic fishing review rejects invalid and inverted dates without treating them as an empty success', () => {
  for (const day of ['2026-02-30', '2025-02-29', '2026-13-01', '2026-1-01', 'garbage']) expect(validReviewDay(day)).toBe(false);
  expect(validReviewDay('2024-02-29')).toBe(true); expect(fishingReview([], '2026-10-20', '2026-10-19')).toBeNull(); expect(fishingReviewCsv([], 'bad', '', 'en')).toBeNull();
});
test('@logic new content is registered for reading, both-language comments and portable records', () => {
  expect(readingItem('pit-wall')!.path).toBe('/formula-1/pit-wall'); expect(discussionPath('/zh/formula-1/pit-wall')).toBe('/formula-1/pit-wall'); expect(readingItem('note-one-moment-different-cities')!.path).toBe('/life/notes/one-moment-different-cities');
  expect(csvRow(['a,b', 'say "hello"', '=SUM(A1)', -1.25])).toBe('"a,b","say ""hello""","\'=SUM(A1)","-1.25"');
});

test('Pit wall validates input, changes scope, shares settings and hands off the selected response', async ({ page }) => {
  await page.goto('/zh/formula-1/pit-wall');
  await page.getByRole('button', { name: '换胎，争取稳定节奏', exact: false }).click();
  const laps = page.getByLabel('剩余圈数', { exact: true }); await laps.fill('4'); await page.getByRole('button', { name: '应用假设', exact: true }).click(); await expect(page.locator('#pit-status')).toContainText('已保留');
  await laps.fill('18'); await page.getByRole('button', { name: '应用假设', exact: true }).click(); await expect(page.locator('.pit-matrix caption')).toContainText('18 圈');
  await page.getByLabel('出站后受阻', { exact: true }).uncheck(); await expect(page.locator('.pit-matrix thead th')).toHaveCount(4);
  const link = page.getByRole('link', { name: '把当前换胎方案带入原策略台' }); await expect(link).toHaveAttribute('href', /\/zh\/formula-1\/the-cost-of-a-stop#lab=v1/);
});
test('Delivery changes preserve prior results on invalid input and can switch the critical branch', async ({ page }) => {
  await page.goto('/zh/work/service-planning#delivery-sequence-title'); await page.getByRole('button', { name: '自提点晚四天', exact: true }).click(); await expect(page.locator('.desk-metrics>div').first()).toContainText('14');
  await page.getByText('自己修改七项工期', { exact: true }).click(); await page.getByLabel('准备自提点', { exact: false }).fill('0'); await page.getByRole('button', { name: '应用工期，重新排一遍', exact: true }).click(); await expect(page.locator('#delivery-status')).toContainText('原结果已保留');
});
test('Fish marker uses the full page even with no fish rows, then restores a specific fish heading', async ({ page }) => {
  await page.goto('/zh/gaming/fish-watch'); await page.getByPlaceholder('鱼名、钓场，中英文都可以').fill('no-such-fish'); await expect(page.locator('.fish-watch-row')).toHaveCount(0);
  await page.locator('.reading-position summary').click(); await page.getByRole('button', { name: '保存当前阅读位置', exact: true }).click(); await expect(page.locator('.position-panel [role=status]')).toContainText('已记');
  await page.goto('/zh/gaming/fish-watch#fish-heading-52009'); await expect(page.locator('#fish-heading-52009')).toBeVisible(); await expect(page.locator('#fish-heading-52009')).toBeFocused();
});
test('Fishing review applies inclusive UTC dates after the notebook filters and rejects an inverted range', async ({ page }) => {
  await page.addInitScript(({ fish }) => localStorage.setItem('ronaldo-fishing-notebook-v1', JSON.stringify({ version: 1, entries: [
    { id: 'review-one', fish, at: '2026-10-18T23:59:59.000Z', outcome: 'setup', note: '前置' },
    { id: 'review-two', fish, at: '2026-10-19T00:00:00.000Z', outcome: 'slipped', note: '' },
    { id: 'review-three', fish, at: '2026-10-19T23:59:59.000Z', outcome: 'caught', note: '钓获' },
  ] })), { fish: windowFish[0].id });
  await page.goto('/zh/gaming/fish-watch'); await page.locator('#fish-journal-panel>summary').click();
  await page.getByLabel('开始日期（UTC）', { exact: true }).fill('2026-10-19'); await page.getByLabel('结束日期（UTC，含当天）', { exact: true }).fill('2026-10-19'); await expect(page.locator('.fish-review-count')).toContainText('2 条记录');
  await page.getByLabel('结束日期（UTC，含当天）', { exact: true }).fill('2026-10-18'); await expect(page.locator('.fishing-review [role=alert]')).toBeVisible(); await expect(page.locator('.notebook-entries>li')).toHaveCount(3);
});
for (const width of [390, 768, 1440]) test(`Advanced desks fit both themes and enlarged text at ${width}px`, async ({ page }) => {
  await page.setViewportSize({ width, height: 960 });
  for (const prefix of ['', '/zh']) for (const theme of ['light', 'dark']) {
    await page.goto(`${prefix}/formula-1/pit-wall`); await page.evaluate(theme => { document.documentElement.dataset.theme = theme; document.documentElement.style.fontSize = '125%'; }, theme);
    await expect(page.locator('h1')).toBeVisible(); expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1)).toBe(true);
    await page.emulateMedia({ reducedMotion: 'reduce' }); await expect(page.locator('.pit-matrix')).toBeVisible();
  }
});

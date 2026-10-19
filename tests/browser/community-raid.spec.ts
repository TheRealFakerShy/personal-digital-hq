import { test, expect } from "@playwright/test";
import { communityServer, communityLoginURL, discussionPath, discussionPaths, commentDraftUpdate, decodeCommentDrafts, commentLimit } from "../../lib/community";
import { readingBackup, parseReadingBackup } from "../../lib/reading-backup";
import { lifeNotes } from "../../lib/life-notes";
import { newRaidPlan, raidEncounters, raidChecks, raidRoles, validRaidPlan, raidPlanReport, raidPlanSummary, decodeRaidPlans } from "../../lib/raid-desk";

test('@logic bilingual threads are stable, distinct and cover every field note', () => {
  expect(new Set(discussionPaths).size).toBe(discussionPaths.length);
  for (const path of discussionPaths) { expect(discussionPath('/zh' + path + '/?source=a#paragraph')).toBe(path); expect(discussionPath(path)).toBe(path); }
  for (const note of lifeNotes) expect(discussionPaths).toContain(note.href);
  for (const path of ['/', '/zh', '/account', '/cv/english', '/contact', 'https://evil.test/work/kopi-and-co', '//evil.test']) expect(discussionPath(path)).toBeNull();
});
test('@logic service configuration accepts only complete credential-free HTTPS URLs', () => {
  expect(communityServer(' https://comments.ronaldoli.com/waline/// ')).toBe('https://comments.ronaldoli.com/waline');
  for (const value of ['', '//comments.ronaldoli.com', 'http://comments.ronaldoli.com', 'javascript:alert(1)', 'https://user:secret@comments.ronaldoli.com', 'https://comments.ronaldoli.com?token=secret', 'https://comments.ronaldoli.com/#key', 'https://comments.ronaldoli.com/?', 'https://comments.ronaldoli.com/#', 'https://localhost', 'https://comments.invalid']) expect(communityServer(value)).toBeNull();
  expect(communityLoginURL(null, 'zh')).toBeNull();
  expect(communityLoginURL('https://comments.ronaldoli.com/base', 'zh')).toBe('https://comments.ronaldoli.com/base/ui/login?lng=zh-CN');
});
test('@logic draft decoding rejects malformed, noncanonical, oversize and invalid records', () => {
  const good = { path: lifeNotes[0].href, text: 'A thought / 想法', savedAt: '2026-10-19T08:00:00.000Z' };
  expect(decodeCommentDrafts(JSON.stringify([good]))).toEqual([good]);
  for (const item of [{ ...good, path: '/zh' + good.path }, { ...good, text: ' ' }, { ...good, text: 'a'.repeat(commentLimit + 1) }, { ...good, savedAt: 'not a date' }, { ...good, path: '/account' }, null]) expect(decodeCommentDrafts(JSON.stringify([item]))).toEqual([]);
  expect(decodeCommentDrafts('x'.repeat(120001))).toEqual([]); expect(decodeCommentDrafts('{')).toEqual([]);
});
test('@logic explicit draft replacement preserves other articles and input objects', () => {
  const first = { path: lifeNotes[0].href, text: 'old', savedAt: '2026-10-19T08:00:00.000Z' }, second = { ...first, path: lifeNotes[1].href, text: 'second' }, before = [first, second];
  const after = commentDraftUpdate(before, first.path, '<script>plain text</script>', first.savedAt)!;
  expect(after.find(item => item.path === second.path)).toEqual(second); expect(before[0].text).toBe('old'); expect(decodeCommentDrafts(JSON.stringify(after))).toEqual(after);
  expect(commentDraftUpdate(before, first.path, '', first.savedAt)).toBeNull(); expect(commentDraftUpdate(before, first.path, 'new', '2026')).toBeNull();
});
test('@logic reading backups retain recognised aliases and reject incompatible files', () => {
  const backup = readingBackup(['kopi', 'work', 'raid-desk', 'unknown']);
  expect(backup.ids).toEqual(['work', 'raid-desk']); expect(parseReadingBackup(JSON.stringify(backup))).toEqual({ ids: ['work', 'raid-desk'], ignored: 0 });
  expect(parseReadingBackup(JSON.stringify({ ...backup, ids: ['unknown', 'kopi', 'work'] }))).toEqual({ ids: ['work'], ignored: 1 });
  for (const value of ['null', '{}', JSON.stringify({ ...backup, version: 2 }), JSON.stringify({ ...backup, ids: [null] }), JSON.stringify({ ...backup, ids: Array(301).fill('work') }), 'a'.repeat(65537)]) expect(parseReadingBackup(value)).toBeNull();
});
test('@logic each raid starts unconfirmed and distinct encounter state is independent', () => {
  expect(raidEncounters).toHaveLength(5); expect(new Set(raidEncounters.map(item => item.id)).size).toBe(5);
  for (const encounter of raidEncounters) { const a = newRaidPlan(encounter.id), b = newRaidPlan(encounter.id); a.choices.x = 'test'; a.checks.push('guide'); expect(b.choices).toEqual({}); expect(b.checks).toEqual([]); expect(b.role).toBe('D3'); expect(validRaidPlan(b)).toBe(true); expect(raidPlanReport(b, 'zh')!.unresolved).toHaveLength(encounter.questions.length); }
});
test('@logic raid input validation rejects crossed strategies and corrupted persisted state', () => {
  const plan = newRaidPlan('m11s'); plan.choices = { fire: 'cross' }; expect(validRaidPlan(plan)).toBe(true);
  for (const value of [{ ...plan, encounter: 'unknown' }, { ...plan, role: 'D5' }, { ...plan, choices: { orbs: 'fixed' } }, { ...plan, choices: { fire: 'unknown' } }, { ...plan, job: 'a'.repeat(65) }, { ...plan, target: 'a'.repeat(161) }, { ...plan, note: 'a'.repeat(601) }, { ...plan, checks: ['guide', 'guide'] }, { ...plan, checks: ['unknown'] }, { ...plan, choices: [] }]) expect(validRaidPlan(value)).toBe(false);
  expect(decodeRaidPlans(JSON.stringify([plan, { ...plan, encounter: 'unknown' }]))).toEqual([plan]); expect(decodeRaidPlans('a'.repeat(32769))).toEqual([]);
});
test('@logic reports cover eighty role-language-encounter combinations without inventing readiness', () => {
  for (const encounter of raidEncounters) for (const role of raidRoles) for (const locale of ['en', 'zh'] as const) {
    const plan = newRaidPlan(encounter.id); plan.role = role; plan.target = 'Check the cue'; plan.note = '个人复盘';
    for (const question of encounter.questions) plan.choices[question.id] = question.options[0].id;
    const before = JSON.stringify(plan), report = raidPlanReport(plan, locale)!;
    expect(report.unresolved).toEqual([]); expect(report.pendingChecks).toHaveLength(raidChecks.length); expect(report.guide.document).toBe(encounter.doc); expect(raidPlanSummary(plan, locale)).toContain('个人复盘'); expect(JSON.stringify(plan)).toBe(before);
    if (encounter.id === 'm12sp1') expect(report.guide.documentAuthor).toContain('NO CCHH');
    if (encounter.id === 'm12sp2') expect(report.guide.scope).toMatch(/fourth|四运/);
  }
});

test('article drafts share language editions, stay isolated by article and survive explicit save', async ({ page }) => {
  const path = lifeNotes[0].href;
  await page.goto('/zh' + path); await page.locator('.comment-draft summary').click(); await page.locator('#comment-draft-text').fill('Keep this thought / 留下想法');
  await page.getByRole('button', { name: '暂存本机', exact: true }).click(); await expect(page.locator('.comment-draft [role=status]')).toContainText('已暂存');
  await page.goto(path); await page.locator('.comment-draft summary').click(); await page.getByRole('button', { name: 'Restore saved draft', exact: true }).click(); await expect(page.locator('#comment-draft-text')).toHaveValue('Keep this thought / 留下想法');
  await page.goto(lifeNotes[1].href); await page.locator('.comment-draft summary').click(); await expect(page.locator('#comment-draft-text')).toHaveValue(''); await expect(page.getByRole('button', { name: 'Restore saved draft', exact: true })).toBeDisabled();
  await page.goto('/account'); await expect(page.locator('.account-drafts')).toContainText('Keep this thought'); await expect(page.getByRole('button', { name: /Sign in & register/ })).toBeDisabled();
});
test('blocked persistent storage reports session-only drafts honestly', async ({ page }) => {
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new Error('blocked'); }; });
  await page.goto('/zh' + lifeNotes[0].href); await page.locator('.comment-draft summary').click(); await page.locator('#comment-draft-text').fill('会话草稿'); await page.getByRole('button', { name: '暂存本机', exact: true }).click(); await expect(page.locator('.comment-draft [role=status]')).toContainText('当前页面会话');
});
test('reading-list import previews before a non-destructive merge', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('ronaldo-reading-list-v1', '["work"]'));
  await page.goto('/zh/account');
  await page.locator('.account-library input[type=file]').setInputFiles({ name: 'list.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ kind: 'ljl-reading-list', version: 1, ids: ['raid-desk'] })) });
  expect(await page.evaluate(() => localStorage.getItem('ronaldo-reading-list-v1'))).toBe('["work"]');
  await page.getByRole('button', { name: '确认并入收藏' }).click(); expect(JSON.parse((await page.evaluate(() => localStorage.getItem('ronaldo-reading-list-v1')))!)).toEqual(['work', 'raid-desk']);
});
test('raid notes remain separate across encounters and restore after reload', async ({ page }) => {
  await page.goto('/zh/gaming/raid-desk'); const target = page.locator('.raid-field input').nth(1); await target.fill('先看提示');
  await page.getByRole('button', { name: /M11S/ }).click(); await expect(page.locator('.raid-editor h3')).toBeFocused(); await expect(target).toHaveValue('');
  await target.fill('M11 目标'); await page.getByRole('button', { name: '保存本篇准备记录' }).click(); await page.getByRole('button', { name: /^M9S/ }).click(); await expect(target).toHaveValue('先看提示');
  await page.reload(); await page.getByRole('button', { name: /M11S/ }).click(); await page.getByRole('button', { name: '恢复已存记录' }).click(); await expect(target).toHaveValue('M11 目标');
});
test('raid video loads only by choice and is removed on encounter change', async ({ page }) => {
  await page.route('**/player.bilibili.com/**', route => route.abort()); await page.goto('/gaming/raid-desk'); await expect(page.locator('.raid-video iframe')).toHaveCount(0);
  await page.getByRole('button', { name: /Load the Bilibili video here/ }).click(); await expect(page.locator('.raid-video iframe')).toHaveAttribute('src', /BV1T1ZUBFEQX.*autoplay=0/);
  await page.getByRole('button', { name: /M11S/ }).click(); await expect(page.locator('.raid-video iframe')).toHaveCount(0);
});
test('native raid guide and article discussion remain informative without scripts', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false }); const page = await context.newPage();
  await page.goto('http://127.0.0.1:4173/zh/gaming/raid-desk'); await expect(page.locator('.raid-source-reader details')).toHaveCount(5); await page.locator('.raid-source-reader summary').last().click(); await expect(page.locator('.raid-source-reader details').last()).toContainText('本体四运'); await expect(page.locator('.community-status')).toContainText('尚未开放'); await context.close();
});
for (const width of [390, 768, 1440]) test(`account and raid reading fit ${width}px in both languages and themes`, async ({ page }) => {
  await page.setViewportSize({ width, height: 1000 });
  for (const theme of ['light', 'dark']) for (const prefix of ['', '/zh']) for (const path of ['/account', '/gaming/raid-desk']) {
    await page.goto(prefix + path); await page.evaluate(theme => { document.documentElement.dataset.theme = theme; document.documentElement.style.fontSize = '125%'; }, theme);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2); await expect(page.locator('h1')).toBeVisible();
  }
});

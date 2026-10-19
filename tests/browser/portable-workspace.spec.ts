import { test, expect } from "@playwright/test";
import { encryptWorkspace, decryptWorkspace } from "../../lib/workspace-crypto";
import { applyWorkspaceMerge, captureWorkspace, prepareWorkspaceMerge, parseRaidPreparation, validateWorkspace, type Workspace, type WorkspaceStorage } from "../../lib/workspace";
import { localDataKeys } from "../../lib/local-data";
import { validReadingPosition, decodeReadingPositions, positionHref } from "../../lib/reading-positions";
import { lifeNotes } from "../../lib/life-notes";
import { newRaidPlan, raidPlanReport } from "../../lib/raid-desk";
import { windowFish } from "../../lib/fishing-windows";
import { readingItem } from "../../lib/reading-catalogue";
import { fieldReadingTrails } from "../../lib/field-reading-trails";

const stamp = '2026-10-19T12:00:00.000Z', password = 'local-test-passphrase-39';
const position = () => ({ path: lifeNotes[0].href, anchor: 'note-paragraph-3', percent: 42, savedAt: stamp, locale: 'zh' as const });
function sample(): Workspace { return { kind: 'ljl-workspace', version: 1, createdAt: stamp, data: { reading: ['work'], positions: [position()], raids: [{ ...newRaidPlan('m11s'), note: '下一把看清提示 / next cue' }], fishing: [{ id: 'fish-note-39', fish: windowFish[0].id, at: stamp, outcome: 'note', note: '提前到场' }], drafts: [{ path: lifeNotes[0].href, text: '私密草稿 <b>plain text</b>', savedAt: stamp }] } }; }
class MemoryStorage implements WorkspaceStorage {
  values = new Map<string, string>(); reads: string[] = []; calls = 0; fail = new Set<number>();
  getItem(key: string) { this.reads.push(key); return this.values.get(key) ?? null; }
  setItem(key: string, value: string) { this.calls++; if (this.fail.has(this.calls)) throw new Error('blocked'); this.values.set(key, value); }
  removeItem(key: string) { this.values.delete(key); }
}
test('@logic encrypted workspace round-trips all five areas and Unicode with fresh nonces', async () => {
  const source = sample(), first = await encryptWorkspace(source, password), second = await encryptWorkspace(source, password);
  expect(first).not.toBe(second); expect(first).not.toContain(password); expect(first).not.toContain('私密草稿');
  expect(await decryptWorkspace(first, password)).toEqual(validateWorkspace(source));
  expect(JSON.parse(first).salt).not.toBe(JSON.parse(second).salt); expect(JSON.parse(first).iv).not.toBe(JSON.parse(second).iv);
});
test('@logic encrypted backup rejects wrong passwords, tampering and hostile cost parameters', async () => {
  const file = await encryptWorkspace(sample(), password), value = JSON.parse(file);
  await expect(decryptWorkspace(file, 'another-test-passphrase')).rejects.toThrow();
  const bytes = atob(value.data); value.data = btoa(String.fromCharCode(bytes.charCodeAt(0) ^ 1) + bytes.slice(1)); await expect(decryptWorkspace(JSON.stringify(value), password)).rejects.toThrow();
  for (const changes of [{ iterations: 999999999 }, { iv: 'AA==' }, { salt: 'AA==' }, { version: 2 }, { data: '!!!!' }]) await expect(decryptWorkspace(JSON.stringify({ ...JSON.parse(file), ...changes }), password)).rejects.toThrow();
  await expect(encryptWorkspace(sample(), 'short')).rejects.toThrow(); await expect(decryptWorkspace('x'.repeat(4 * 1024 * 1024 + 1), password)).rejects.toThrow();
});
test('@logic workspace scope reads only selected known keys and never includes a login token', () => {
  const store = new MemoryStorage(); store.values.set(localDataKeys.reading, '["kopi"]'); store.values.set(localDataKeys.raids, '[]'); store.values.set('WALINE_USER', '{"token":"not-in-backup"}');
  const captured = captureWorkspace(store, ['reading', 'raids']); expect(captured.data).toEqual({ reading: ['work'], raids: [] }); expect(new Set(store.reads)).toEqual(new Set([localDataKeys.reading, localDataKeys.raids])); expect(JSON.stringify(captured)).not.toContain('token');
});
test('@logic workspace validation rejects bad records, unknown sections and conflicting identifiers', () => {
  const a = sample();
  for (const data of [{ reading: ['unknown'] }, { drafts: [{ path: '/account', text: 'invalid', savedAt: stamp }] }, { positions: [{ ...position(), anchor: 'javascript:alert(1)' }] }, { raids: [{ ...newRaidPlan('m9s'), choices: { fire: 'cross' } }] }, { fishing: [a.data.fishing![0], a.data.fishing![0]] }, { tokens: [] }]) expect(() => validateWorkspace({ ...a, data })).toThrow();
  expect(() => validateWorkspace({ ...a, data: {} })).toThrow(); expect(() => validateWorkspace({ ...a, version: 2 })).toThrow();
});
test('@logic merge preview is read-only, retains local conflicts and limits selected areas', () => {
  const store = new MemoryStorage(), localRaid = { ...newRaidPlan('m11s'), note: 'local stays' }; store.values.set(localDataKeys.reading, '["gaming"]'); store.values.set(localDataKeys.raids, JSON.stringify([localRaid]));
  const before = JSON.stringify([...store.values]), incoming = sample(), plan = prepareWorkspaceMerge(store, incoming, ['reading', 'raids']);
  expect(JSON.stringify([...store.values])).toBe(before); expect(plan.rows.map(row => [row.area, row.added, row.retained])).toEqual([['reading', 1, 0], ['raids', 0, 1]]);
  expect(applyWorkspaceMerge(store, plan).status).toBe('success'); expect(JSON.parse(store.values.get(localDataKeys.reading)!)).toEqual(['gaming', 'work']); expect(JSON.parse(store.values.get(localDataKeys.raids)!)[0].note).toBe('local stays'); expect(store.values.has(localDataKeys.drafts)).toBe(false);
});
test('@logic data changed since the preview blocks all writes', () => {
  const store = new MemoryStorage(), plan = prepareWorkspaceMerge(store, sample(), ['reading', 'positions']); store.values.set(localDataKeys.reading, '["gaming"]');
  expect(applyWorkspaceMerge(store, plan)).toEqual({ status: 'stale', keys: [] }); expect(store.calls).toBe(0); expect(store.values.has(localDataKeys.positions)).toBe(false);
});
test('@logic write failure restores previous values and a failed rollback is reported separately', () => {
  for (const partial of [false, true]) {
    const store = new MemoryStorage(); store.values.set(localDataKeys.reading, '["gaming"]'); store.values.set(localDataKeys.positions, '[]'); const initial = JSON.stringify([...store.values]);
    const plan = prepareWorkspaceMerge(store, sample(), ['reading', 'positions']); store.fail = new Set(partial ? [2, 3] : [2]);
    expect(applyWorkspaceMerge(store, plan).status).toBe(partial ? 'partial' : 'rolled-back'); if (!partial) expect(JSON.stringify([...store.values])).toBe(initial);
  }
});
test('@logic duplicate-only merges perform no writes and over-capacity notebooks fail before commit', () => {
  const store = new MemoryStorage(); store.values.set(localDataKeys.reading, '["work"]'); expect(prepareWorkspaceMerge(store, sample(), ['reading']).writes).toEqual([]);
  store.values.set(localDataKeys.fishing, JSON.stringify({ version: 1, entries: Array.from({ length: 200 }, (_, i) => ({ ...sample().data.fishing![0], id: 'local-' + i })) }));
  expect(() => prepareWorkspaceMerge(store, sample(), ['fishing'])).toThrow(); expect(store.calls).toBe(0);
});
test('@logic reading markers preserve only valid article anchors and canonical paths', () => {
  const p = position(); expect(validReadingPosition(p)).toBe(true); expect(positionHref(p, 'en')).toBe(p.path + '#note-paragraph-3'); expect(positionHref(p, 'zh')).toBe('/zh' + p.path + '#note-paragraph-3');
  for (const value of [{ ...p, path: '/zh' + p.path }, { ...p, anchor: '#bad' }, { ...p, percent: 101 }, { ...p, percent: 2.5 }, { ...p, savedAt: '2026-02-30T12:00:00.000Z' }]) expect(validReadingPosition(value)).toBe(false);
  expect(decodeReadingPositions(JSON.stringify([p, { ...p, percent: 70 }]))).toEqual([{ ...p, percent: 70 }]); expect(decodeReadingPositions('x'.repeat(30001))).toEqual([]);
});
test('@logic raid import retains the plan only and does not trust embedded guide metadata', () => {
  const plan = newRaidPlan('m10s'), report = raidPlanReport(plan, 'zh')!;
  expect(parseRaidPreparation(JSON.stringify({ ...report, guide: { document: 'https://untrusted.test' } }))).toEqual(plan);
  expect(parseRaidPreparation(JSON.stringify({ ...report, version: 2 }))).toBeNull(); expect(parseRaidPreparation(JSON.stringify({ ...report, plan: { ...plan, choices: { wrong: 'value' } } }))).toBeNull();
});
test('@logic new notes and every curated trail remain valid reading-list entries', () => {
  for (const slug of ['the-next-pull', 'what-a-handoff-needs']) { const note = lifeNotes.find(item => item.slug === slug)!; expect(note.en.paragraphs.length).toBeGreaterThanOrEqual(7); expect(note.zh.paragraphs).toHaveLength(note.en.paragraphs.length); expect(readingItem('note-' + slug)).toBeTruthy(); }
  for (const trail of fieldReadingTrails) for (const stop of trail.stops) expect(readingItem(stop.id), stop.id).toBeTruthy();
});

test('reading marker saves a mid-article paragraph and resumes in the other language', async ({ page }) => {
  await page.goto('/zh/life/notes/the-next-pull'); await page.locator('#note-paragraph-3').scrollIntoViewIfNeeded(); await page.locator('.reading-position summary').click(); await page.getByRole('button', { name: '保存当前阅读位置', exact: true }).click();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('ljl-reading-positions-v1') || '[]')[0]); expect(saved.path).toBe('/life/notes/the-next-pull'); expect(saved.percent).toBeLessThan(100); expect(saved.anchor).toMatch(/^note-paragraph-/);
  await page.goto('/account'); await page.locator('.continue-reading a').first().click(); await expect(page).toHaveURL(new RegExp('/life/notes/the-next-pull#' + saved.anchor));
});
test('workspace encryption and preview do not alter data before explicit merge', async ({ page }) => {
  const fixture = await encryptWorkspace(sample(), password); await page.goto('/zh/account');
  await page.getByLabel('文件的备份密码', { exact: true }).fill(password); await page.locator('.vault-file input').setInputFiles({ name: 'workspace.json', mimeType: 'application/json', buffer: Buffer.from(fixture) });
  await expect(page.locator('.vault-preview')).toBeVisible(); expect(await page.evaluate(() => localStorage.getItem('ronaldo-reading-list-v1'))).toBeNull();
  await expect(page.locator('.vault-preview input[type=checkbox]').last()).not.toBeChecked(); await page.getByRole('button', { name: '确认合并到本机' }).click();
  expect(JSON.parse((await page.evaluate(() => localStorage.getItem('ronaldo-reading-list-v1')))!)).toEqual(['work']); expect(await page.evaluate(() => localStorage.getItem('ljl-comment-drafts-v1'))).toBeNull(); await expect(page.locator('.continue-reading li')).toHaveCount(1);
});
test('cancelled or invalid raid import leaves unsaved work untouched', async ({ page }) => {
  await page.goto('/zh/gaming/raid-desk'); const target = page.locator('.raid-editor .raid-field input').nth(1); await target.fill('本机未保存的目标'); await page.locator('.raid-plan-import summary').click();
  const report = raidPlanReport({ ...newRaidPlan('m11s'), target: '导入的目标' }, 'zh'); await page.locator('.raid-plan-import input[type=file]').setInputFiles({ name: 'plan.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(report)) });
  await expect(target).toHaveValue('本机未保存的目标'); await page.locator('.raid-import-preview').getByRole('button', { name: '取消', exact: true }).click(); await expect(target).toHaveValue('本机未保存的目标');
  await page.locator('.raid-plan-import input[type=file]').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{}') }); await expect(target).toHaveValue('本机未保存的目标');
});
for (const width of [390, 768, 1440]) test(`portable workspace fits ${width}px with enlarged text and both themes`, async ({ page }) => {
  await page.setViewportSize({ width, height: 1000 });
  for (const locale of ['', '/zh']) for (const theme of ['dark', 'light']) { await page.goto(locale + '/account'); await page.evaluate(value => { document.documentElement.dataset.theme = value; document.documentElement.style.fontSize = '125%'; }, theme); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(2); await expect(page.locator('#workspace-backup-title')).toBeVisible(); }
});

import { test, expect } from './fixtures';
import { defaultJournalState, readJournalState, journalViewUrl } from '../../lib/journal-state';
import { filterJournal } from '../../lib/journal-filter';
import { lifeNotes } from '../../lib/life-notes';
import { fishingOutcomes, filterFishingEntries, notebookJson, notebookKey, type FishingEntry } from '../../lib/fishing-notebook';

const entries: FishingEntry[] = [
  {id:'entry-a',fish:52009,at:'2026-10-11T00:00:00.000Z',outcome:'setup',note:'前置还差一条'},
  {id:'entry-b',fish:52009,at:'2026-10-12T00:00:00.000Z',outcome:'note',note:'留好技能，准备下一窗'},
  {id:'entry-c',fish:52008,at:'2026-10-13T00:00:00.000Z',outcome:'caught',note:'本地测试记录'},
  {id:'entry-d',fish:52009,at:'2026-10-14T00:00:00.000Z',outcome:'slipped',note:'目标脱钩'},
];

test('@logic journal links round-trip Chinese, topics and order without adding unrelated data', () => {
  for (const locale of ['en','zh'] as const) for (const topic of ['all','everyday','learning','design'] as const) for (const order of ['newest','oldest'] as const) {
    const state = {topic, order, query:'F1 轮胎 & 天气 + 进站?'};
    const url = new URL(journalViewUrl(locale,state));
    expect(readJournalState(url.search)).toEqual(state); expect(url.origin).toBe('https://www.ronaldoli.com'); expect(url.pathname).toBe(locale === 'zh' ? '/zh/life' : '/life'); expect(url.hash).toBe('#field-notes');
  }
  expect(readJournalState('?note-topic=oops&note-order=oops&other=private')).toEqual(defaultJournalState);
  expect(readJournalState('?note-q='+'字'.repeat(200)).query).toHaveLength(160);
  expect(new URL(journalViewUrl('en',defaultJournalState)).search).toBe('');
});

test('@logic journal shared views produce the same matches in either language', () => {
  const state = {topic:'everyday' as const,order:'oldest' as const,query:'轮胎'};
  const original = filterJournal(lifeNotes,state.topic,state.query).map(n=>n.slug);
  expect(original).toContain('after-the-chequered-flag');
  for (const locale of ['en','zh'] as const) {
    const restored = readJournalState(new URL(journalViewUrl(locale,state)).search);
    expect(filterJournal(lifeNotes,restored.topic,restored.query).map(n=>n.slug)).toEqual(original);
  }
});

test('@logic fishing review combines outcome and bilingual full-text search, orders safely and preserves exports', () => {
  const before = notebookJson(entries);
  expect(filterFishingEntries(entries,'all','SKYFROND 前置','newest').map(e=>e.id)).toEqual(['entry-a']);
  expect(filterFishingEntries(entries,'all','观察','newest').map(e=>e.id)).toEqual(['entry-b']);
  expect(filterFishingEntries(entries,'caught','Skyfrond','newest')).toEqual([]);
  expect(filterFishingEntries(entries,'all','　ＳＫＹＦＲＯＮＤ　','oldest').map(e=>e.id)).toEqual(['entry-a','entry-b','entry-d']);
  expect(filterFishingEntries(entries,'all','','newest').map(e=>e.id)).toEqual(['entry-d','entry-c','entry-b','entry-a']);
  expect(fishingOutcomes.reduce((total,outcome)=>total+filterFishingEntries(entries,outcome,'','newest').length,0)).toBe(entries.length);
  expect(filterFishingEntries([], 'all','','oldest')).toEqual([]); expect(notebookJson(entries)).toBe(before);
});

for (const prefix of ['', '/zh']) test(`Shared journal restores and copies a view, with manual fallback ${prefix||'en'}`, async ({ page }) => {
  const url = new URL(journalViewUrl(prefix ? 'zh':'en',{topic:'learning',query:'苹果 API',order:'oldest'}));
  await page.goto(prefix+'/life'+url.search+'#field-notes');
  await expect(page.locator('#journal-search')).toHaveValue('苹果 API'); await expect(page.locator('#journal-order')).toHaveValue('oldest');
  await expect(page.locator('.journal-card:visible')).toHaveCount(1);
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async(value:string)=>{document.body.dataset.copied=value;}}}));
  await page.locator('.journal-share button').click(); await expect(page.locator('body')).toHaveAttribute('data-copied',url.toString());
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('denied');}}}));
  await page.locator('.journal-share button').click(); await expect(page.locator('.journal-share-fallback input')).toHaveValue(url.toString());
  await page.locator('#journal-search').fill('another'); await expect(page.locator('.journal-share-fallback')).toHaveCount(0);
  await page.locator('.journal-search-row button').click(); await expect(page.locator('.journal-card:visible')).toHaveCount(lifeNotes.length);
});

for (const prefix of ['', '/zh']) test(`Fishing review filters all five outcomes and restores the full notebook ${prefix||'en'}`, async ({ page }) => {
  await page.addInitScript(([key,value])=>localStorage.setItem(key,value),[notebookKey,notebookJson(entries)]);
  await page.goto(prefix+'/gaming/fish-watch'); await page.locator('#fish-journal-panel > summary').click();
  const notebook = page.locator('.fishing-notebook'); await expect(notebook.locator('.notebook-entries li')).toHaveCount(4);
  await expect(notebook.locator('.notebook-stats button')).toHaveCount(5); await notebook.locator('.notebook-stats button').last().click(); await expect(notebook.locator('.notebook-entries li')).toHaveCount(1);
  await notebook.locator('.notebook-review-controls input').fill('Skyfrond 下一窗'); await expect(notebook.locator('.notebook-entries li')).toHaveCount(1);
  await notebook.locator('.notebook-review-controls input').fill('no-such-note'); await expect(notebook.locator('.notebook-entries li')).toHaveCount(0);
  await notebook.locator('.notebook-review-controls button').click(); await notebook.locator('.notebook-review-controls select').selectOption('oldest');
  await expect(notebook.locator('.notebook-entries time').first()).toHaveAttribute('datetime',entries[0].at);
  await notebook.locator('.notebook-form select').first().selectOption('52009'); await notebook.locator('.notebook-review-heading input').check(); await expect(notebook.locator('.notebook-entries li')).toHaveCount(3);
  expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)!).entries.length,notebookKey)).toBe(4);
});

test('Homepage notes have row-aware dividers, and the new note has readable links', async ({ page }) => {
  await page.setViewportSize({width:1440,height:1000}); await page.goto('/zh');
  const cards=page.locator('.field-grid article'); await expect(cards).toHaveCount(4);
  await expect(cards.nth(1)).toHaveCSS('border-right-width','0px'); await expect(cards.nth(0)).toHaveCSS('border-bottom-width','1px'); await expect(cards.nth(2)).toHaveCSS('border-bottom-width','0px');
  await page.setViewportSize({width:390,height:1000}); await expect(cards.nth(2)).toHaveCSS('border-bottom-width','1px'); await expect(cards.nth(3)).toHaveCSS('border-bottom-width','0px');
  await page.goto('/zh/life/notes/after-the-chequered-flag'); await expect(page.locator('.note-body > p')).toHaveCount(6);
  await expect(page.locator('.note-body a[href="/zh/formula-1/telemetry"]')).toHaveCount(1);
});

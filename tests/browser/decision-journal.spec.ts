import { test, expect } from "@playwright/test";
import { cleanDecisionRecord, readDecisionJournal, deliveryLink, readDeliveryLink, decisionHref, decisionFields, decisionReport, type DecisionRecord } from "../../lib/decision-journal";
import { deliveryBaseline } from "../../lib/delivery-sequence";
import { defaultPitState, readPitLink } from "../../lib/pit-wall";
import { captureWorkspace, prepareWorkspaceMerge, applyWorkspaceMerge, validateWorkspace, type WorkspaceStorage } from "../../lib/workspace";
import { encryptWorkspace, decryptWorkspace } from "../../lib/workspace-crypto";
import { localDataKeys } from "../../lib/local-data";
import { lifeNotes } from "../../lib/life-notes";
import { jsonNotes, rssNotes, xmlText } from "../../lib/note-feeds";
const savedAt = '2026-10-20T08:00:00.000Z';
const pit = (): DecisionRecord => ({ id: 'pit-41', kind: 'pit-wall', modelVersion: 1, savedAt, reason: '先留赛道位置 / preserve position <&>', state: defaultPitState() });
const delivery = (): DecisionRecord => ({ id: 'delivery-41', kind: 'delivery', modelVersion: 1, savedAt, reason: '先测试再交接', state: { ...deliveryBaseline } });
class Store implements WorkspaceStorage { values = new Map<string,string>(); calls=0; getItem(key:string){return this.values.get(key)??null;} setItem(key:string,value:string){this.calls++;this.values.set(key,value);} removeItem(key:string){this.values.delete(key);} }
test('@logic decision records validate both models and remove unrelated imported properties',()=>{
  const a = pit(); expect(cleanDecisionRecord({...a, token:'secret', state:{...a.state, token:'secret'}})).toEqual(a);
  expect(cleanDecisionRecord(delivery())).toEqual(delivery());
  for(const change of [{modelVersion:2},{savedAt:'2026-02-30T08:00:00.000Z'},{reason:'a'.repeat(601)},{reason:'bad\u0000'},{id:'../escape'},{kind:'unknown'},{state:[]},{state:{...defaultPitState(),futures:[]}},{state:{...defaultPitState(),pit:21.1}}]) expect(cleanDecisionRecord({...a,...change})).toBeNull();
  expect(cleanDecisionRecord({...delivery(),state:{...deliveryBaseline,site:0}})).toBeNull();
  expect(cleanDecisionRecord({...delivery(),state:{...deliveryBaseline,site:2.5}})).toBeNull();
});
test('@logic journal rejects duplicate identities and oversized input, orders valid saved versions',()=>{
  expect(readDecisionJournal(null)).toEqual([]); expect(readDecisionJournal(JSON.stringify([delivery(),pit()])).map(row=>row.id)).toEqual(['delivery-41','pit-41']);
  for(const raw of ['{', 'x'.repeat(300001),JSON.stringify([pit(),pit()]),JSON.stringify(Array.from({length:61},(_,i)=>({...pit(),id:'p-'+i})))]) expect(()=>readDecisionJournal(raw)).toThrow();
});
test('@logic public tool links round-trip applied settings and exclude private reasons and IDs',()=>{
  for(const entry of [pit(),delivery()])for(const locale of ['zh','en'] as const){const href=decisionHref(entry,locale);expect(href).not.toContain(entry.reason);expect(href).not.toContain(entry.id);expect(href.startsWith(locale==='zh'?'/zh/':'/')).toBe(true);expect(entry.kind==='pit-wall'?readPitLink(href.slice(href.indexOf('#'))):readDeliveryLink(href.slice(href.indexOf('#')))).toEqual(entry.state);}
  const hash=deliveryLink(deliveryBaseline);for(const bad of [hash+'&scope=1',hash.replace('v=1','v=2'),hash.replace('&scope=2',''),hash+'&extra=1',hash.replace('site=3','site=3.5'),hash.replace('site=3','site=99')])expect(readDeliveryLink(bad)).toBeNull();
  expect(decisionFields(delivery(),'zh')[0][1]).toBe('12');expect(decisionReport([pit()],'zh')).toContain(pit().reason);
});
test('@logic sixth encrypted workspace scope preserves reasoning, remains optional and keeps local conflicts',async()=>{
  const store = new Store();store.values.set(localDataKeys.decisions,JSON.stringify([pit(),delivery()]));
  expect(captureWorkspace(store,['reading']).data.decisions).toBeUndefined();
  const workspace=captureWorkspace(store,['decisions']);const encrypted=await encryptWorkspace(workspace,'fixture-passphrase-41');expect(encrypted).not.toContain(pit().reason);expect(await decryptWorkspace(encrypted,'fixture-passphrase-41')).toEqual(validateWorkspace(workspace));
  const target = new Store();target.values.set(localDataKeys.decisions,JSON.stringify([{...pit(),reason:'local wins'}]));const plan=prepareWorkspaceMerge(target,workspace,['decisions']);expect(target.calls).toBe(0);expect(plan.rows[0]).toMatchObject({added:1,retained:1});expect(applyWorkspaceMerge(target,plan).status).toBe('success');expect(readDecisionJournal(target.values.get(localDataKeys.decisions)!)[1].reason).toBe('local wins');
  expect(validateWorkspace({kind:'ljl-workspace',version:1,createdAt:savedAt,data:{reading:[],positions:[],raids:[],fishing:[],drafts:[]}}).data.decisions).toBeUndefined();
});
test('@logic journal capacity and unreadable local data fail before workspace writes',()=>{
  const source = {kind:'ljl-workspace',version:1,createdAt:savedAt,data:{decisions:[delivery()]}};
  const store=new Store();store.values.set(localDataKeys.decisions,JSON.stringify(Array.from({length:60},(_,i)=>({...pit(),id:'local-'+i}))));expect(()=>prepareWorkspaceMerge(store,validateWorkspace(source),['decisions'])).toThrow();expect(store.calls).toBe(0);
  store.values.set(localDataKeys.decisions,'bad');expect(()=>prepareWorkspaceMerge(store,validateWorkspace(source),['decisions'])).toThrow();expect(store.calls).toBe(0);
});
test('@logic bilingual feeds retain full public text, canonical IDs and authored calendar dates',()=>{
  for(const locale of ['zh','en'] as const){const feed=jsonNotes(locale);expect(feed.items).toHaveLength(lifeNotes.length);expect(new Set(feed.items.map(item=>item.id)).size).toBe(lifeNotes.length);for(const note of lifeNotes){const item=feed.items.find(row=>row.url.endsWith(note.href))!;expect(item.content_text).toBe(note[locale].paragraphs.join('\n\n'));expect(item._ljl.authored_date).toBe(note.date);expect(item).not.toHaveProperty('date_published');expect(item.id).toBe('https://www.ronaldoli.com'+(locale==='zh'?'/zh':'')+note.href);}const rss=rssNotes(locale);expect(rss.match(/<item>/g)).toHaveLength(lifeNotes.length);expect(rss).not.toContain('<pubDate>');expect(rss).not.toContain('<lastBuildDate>');}
  expect(xmlText('<&>"\'')).toBe('&lt;&amp;&gt;&quot;&apos;');
  const fixture={...lifeNotes[0],en:{...lifeNotes[0].en,title:'<&> title',paragraphs:['Literal <script> & ]]> text']}};const rss=rssNotes('en',[fixture]);expect(rss).not.toContain('<script>');expect(rss).toContain('&amp;lt;script&amp;gt;');expect(rss).toContain(']]&amp;gt;');
});

test('Decision journal saves two versions, compares their reasons and keeps backup opt-in',async({page})=>{
  await page.goto('/zh/work/service-planning');const recorder=page.locator('.delivery-sequence > .decision-recorder');await recorder.locator('textarea').fill('先确保联合测试');await recorder.getByRole('button',{name:'保存当前设置与理由',exact:true}).click();await expect(recorder.getByRole('status')).toContainText('已保存');await recorder.locator('textarea').fill('再看另一版');await recorder.getByRole('button',{name:'保存当前设置与理由',exact:true}).click();await page.goto('/zh/account#decision-journal');const journal=page.locator('#decision-journal');await expect(journal.locator('.decision-records>li')).toHaveCount(2);await journal.getByRole('checkbox').nth(0).check();await journal.getByRole('checkbox').nth(1).check();await expect(journal.getByRole('table')).toContainText('先确保联合测试');await expect(page.locator('.vault-check').filter({hasText:'决策日志'}).getByRole('checkbox')).not.toBeChecked();
});

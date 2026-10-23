import { test, expect } from '@playwright/test';
import { cleanEvidenceState, evidenceBrief, evidenceDecisions, evidenceFields, evidenceFrames, evidenceKeys, evidenceLink, evidenceResult, readEvidenceLink, type EvidenceState } from '../../lib/evidence-studio';
import { cleanDecisionRecord, decisionFields, decisionHref, decisionReport, readDecisionJournal, type DecisionRecord } from '../../lib/decision-journal';
import { captureWorkspace, prepareWorkspaceMerge, applyWorkspaceMerge, type WorkspaceStorage } from '../../lib/workspace';
import { localDataKeys } from '../../lib/local-data';
import { readingItem } from '../../lib/reading-catalogue';
import { discussionPath } from '../../lib/community';
import { noteFor, noteNext } from '../../lib/life-notes';
import { filterSingaporeScenes } from '../../lib/singapore-chapter';
const record=(state:EvidenceState):DecisionRecord & {kind:"evidence";state:EvidenceState}=>({id:'evidence-52',modelVersion:1,savedAt:'2026-10-23T12:00:00.000Z',reason:'私人的判断 <&> / my reasoning',kind:'evidence',state});
class Store implements WorkspaceStorage { values=new Map<string,string>();getItem(k:string){return this.values.get(k)??null;}setItem(k:string,v:string){this.values.set(k,v);}removeItem(k:string){this.values.delete(k);} }
test('@logic every evidence subset round-trips and only the relevant requirements change the next stage',()=>{
 for(const decision of evidenceDecisions)for(let mask=0;mask<2**evidenceKeys.length;mask++){
  const state:EvidenceState={decision,present:evidenceKeys.filter((_,i)=>(mask&2**i)!==0)},result=evidenceResult(state);
  expect(readEvidenceLink(evidenceLink(state))).toEqual(state);
  expect(result.missing).toEqual(evidenceFrames[decision].required.filter(k=>!state.present.includes(k)));
  expect(result.stage).toBe(result.missing.length?'investigate':'compare');
  const irrelevant=evidenceKeys.find(k=>!evidenceFrames[decision].required.includes(k)&&!state.present.includes(k));
  if(irrelevant)expect(evidenceResult({...state,present:[...state.present,irrelevant]}).missing).toEqual(result.missing);
  for(const locale of ['en','zh'] as const){expect(evidenceFields(state,locale)).toHaveLength(4);expect(evidenceBrief(state,locale)).toContain('https://www.ronaldoli.com');}
 }
});
test('@logic malformed evidence links and imported states fail without coercion or duplicate acceptance',()=>{
 for(const bad of [null,[],{}, {decision:'unknown',present:[]},{decision:'products',present:['products','products']},{decision:'outlets',present:['unknown']},{decision:'labour',present:7}])expect(cleanEvidenceState(bad)).toBeNull();
 for(const bad of ['#other=v=1&d=outlets&m=0','#evidence=v=2&d=outlets&m=0','#evidence=v=1&d=products&m=128','#evidence=v=1&d=products&m=01','#evidence=v=1&d=products&m=-1','#evidence=v=1&d=products&m=2.1','#evidence=v=1&d=products&m=0&m=1','#evidence=v=1&d=products&m=0&reason=private','#evidence=v=1&d=products','#evidence=v=1&d=nope&m=0'])expect(readEvidenceLink(bad)).toBeNull();
 expect(cleanEvidenceState({decision:'products',present:['substitution','products'],token:'secret'})).toEqual({decision:'products',present:['products','substitution']});
});
test('@logic evidence records join private journal backups while public links omit reasoning and identity',()=>{
 const entry=record({decision:'products',present:['products']});expect(cleanDecisionRecord({...entry,token:'secret',state:{...entry.state,token:'secret'}})).toEqual(entry);
 expect(readDecisionJournal(JSON.stringify([entry]))).toEqual([entry]);
 for(const locale of ['en','zh'] as const){const url=decisionHref(entry,locale);expect(url).not.toContain(entry.id);expect(url).not.toContain(entry.reason);expect(readEvidenceLink(url.slice(url.indexOf('#')))).toEqual(entry.state);expect(decisionFields(entry,locale)).toEqual(evidenceFields(entry.state,locale));expect(decisionReport([entry],locale)).toContain(entry.reason);}
 const source=new Store(),target=new Store();source.setItem(localDataKeys.decisions,JSON.stringify([entry]));expect(captureWorkspace(source,['reading']).data.decisions).toBeUndefined();const backup=captureWorkspace(source,['decisions']),plan=prepareWorkspaceMerge(target,backup,['decisions']);expect(plan.rows[0].added).toBe(1);expect(applyWorkspaceMerge(target,plan).status).toBe('success');expect(readDecisionJournal(target.getItem(localDataKeys.decisions))).toEqual([entry]);expect(prepareWorkspaceMerge(target,backup,['decisions']).rows[0].retained).toBe(1);
});
test('@logic the new reflection has reading, discussion and Singapore learning paths',()=>{
 const note=noteFor('ask-what-the-data-can-answer')!;expect(noteNext(note)).toBe('/work/evidence-studio');expect(readingItem('evidence-studio')?.path).toBe('/work/evidence-studio');expect(discussionPath('/zh/work/evidence-studio')).toBe('/work/evidence-studio');expect(discussionPath('/zh'+note.href)).toBe(note.href);expect(filterSingaporeScenes('learning').some(s=>s.path==='/work/evidence-studio')).toBe(true);
});
for(const locale of ['en','zh'])test(`Evidence rehearsal compares, restores and exports a local journal version ${locale}`,async({page})=>{
 const prefix=locale==='zh'?'/zh':'';await page.goto(prefix+'/work/evidence-studio');const studio=page.locator('.evidence-studio');
 await studio.getByRole('button',{name:locale==='zh'?'评估产品调整':'Review a product change'}).click();await studio.getByRole('button',{name:locale==='zh'?'固定这一版作对照':'Pin this version to compare'}).click();
 for(const word of locale==='zh'?['产品明细','原因核查','替代影响']:['Product-level records','Checks on the causes','Substitution effects'])await studio.getByRole('checkbox',{name:new RegExp(word)}).check();
 await expect(studio.locator('.evidence-stages > li').last()).toHaveAttribute('data-ready','true');await expect(studio.locator('.evidence-comparison tr[data-changed]')).toHaveCount(3);
 await studio.locator('.decision-recorder textarea').fill('private-note-52');await studio.locator('.decision-recorder').getByRole('button',{name:locale==='zh'?'保存当前设置与理由':'Save applied settings and reasoning',exact:true}).click();
 await studio.getByRole('button',{name:locale==='zh'?'重置练习':'Reset exercise',exact:true}).click();await studio.locator('.decision-recorder details').locator('summary').click();await studio.locator('.decision-recorder').getByRole('button',{name:locale==='zh'?'载入这条设置':'Load these settings'}).click();await expect(studio.getByRole('button',{name:locale==='zh'?'评估产品调整':'Review a product change'})).toHaveAttribute('aria-pressed','true');
 await page.goto(prefix+'/account#decision-journal');await expect(page.locator('.decision-records')).toContainText(locale==='zh'?'证据准备':'Evidence preparation');
});
test('Shared evidence links load the applied question and conditions',async({page})=>{
 const state:EvidenceState={decision:'labour',present:['context','shift-demand','staff-constraints']};await page.goto('/work/evidence-studio'+evidenceLink(state));await expect(page.locator('.evidence-stages > li').last()).toHaveAttribute('data-ready','true');await expect(page.locator('.evidence-goals button[aria-pressed="true"]')).toContainText('Discuss labour');
});

test('The evidence reflection and initial questions remain readable without JavaScript',async({browser},testInfo)=>{
 const context=await browser.newContext({javaScriptEnabled:false}),page=await context.newPage();await page.goto(new URL('/zh/work/evidence-studio',String(testInfo.project.use.baseURL)).href);await expect(page.locator('#article-text')).toContainText('504');await expect(page.locator('.evidence-inputs input')).toHaveCount(7);await expect(page.locator('.evidence-inputs input').first()).toBeDisabled();await expect(page.locator('.evidence-stages')).toContainText('先确定值得关注的地方');await context.close();
});

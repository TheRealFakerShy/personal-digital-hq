import {test,expect} from '@playwright/test';
import {allOffers,offerId,type Offer} from '../../lib/offer-studio';
import {askRehearsal,finishRehearsal,inspectRehearsalOffer,rehearsalCandidates,rehearsalIds,rehearsalQuestions,rehearsalReport,rehearsalRounds,rehearsalScenarios,refusalText,startRehearsal,submitRehearsal} from '../../lib/negotiation-rehearsal';
import {readingItem} from '../../lib/reading-catalogue';
import {discussionPath} from '../../lib/community';

test('@logic rehearsal puzzles have the intended feasible sets, including a genuine empty intersection',()=>{
 expect(rehearsalCandidates('opening').filter(p=>p.accepted).map(p=>offerId(p.offer))).toEqual(['1-1-0','2-1-1','3-1-2']);
 expect(rehearsalCandidates('revisions').filter(p=>p.accepted).map(p=>offerId(p.offer))).toEqual(['2-2-2','3-1-2','3-2-2','4-1-2']);
 expect(rehearsalCandidates('overlap').filter(p=>p.accepted)).toEqual([]);
 for(const id of rehearsalIds){expect(rehearsalCandidates(id)).toHaveLength(45);for(const p of allOffers){const row=inspectRehearsalOffer(id,p);expect(row.accepted).toBe(row.safe&&row.failures.length===0);}for(const locale of ['en','zh'] as const){expect(Object.values(rehearsalScenarios[id][locale].answers).every(Boolean)).toBe(true);}}
});
test('@logic a rehearsal records interleaved questions once and rejects unsafe, duplicate or malformed packages without spending a turn',()=>{
 let state=startRehearsal('opening');state=askRehearsal(state,'timing');expect(askRehearsal(state,'timing')).toBe(state);
 for(const packages of [[],[[0,0,2]],[[1,2,1],[1,2,1]],[[1,2,1],[2,1,1],[3,1,2]],[[8,0,0]],[[0.5,1,1]]])expect(submitRehearsal(state,packages as unknown as Offer[])).toBe(state);
 state=submitRehearsal(state,[[1,2,1]]);state=askRehearsal(state,'budget');expect(state.events.map(e=>e.kind)).toEqual(['question','offer','question']);expect(rehearsalRounds(state)).toHaveLength(1);expect(state.outcome).toBeNull();
});
test('@logic rehearsal acceptance at package zero ends the session; two acceptable offers select the client score and stable first-package tie',()=>{
 const first=submitRehearsal(startRehearsal('opening'),[[1,1,0]]);expect(first.outcome).toBe('deal');expect(rehearsalRounds(first)[0].accepted).toBe(0);
 const pair=submitRehearsal(startRehearsal('revisions'),[[3,2,2],[2,2,2]]);expect(rehearsalRounds(pair)[0].accepted).toBe(1);
 const tie=submitRehearsal(startRehearsal('revisions'),[[2,2,2],[3,1,2]]);expect(rehearsalRounds(tie)[0].accepted).toBe(0);
 expect(askRehearsal(first,'budget')).toBe(first);expect(submitRehearsal(first,[[2,1,1]])).toBe(first);expect(finishRehearsal(first)).toBe(first);
});
test('@logic rehearsal limits end three rejected rounds predictably, voluntary ending is valid, and event records do not alias mutable inputs',()=>{
 let state=startRehearsal('opening');for(const q of rehearsalQuestions)state=askRehearsal(state,q);
 const input:[number,number,number]=[1,2,1];state=submitRehearsal(state,[input]);input[0]=4;expect(rehearsalRounds(state)[0].packages[0]).toEqual([1,2,1]);
 state=submitRehearsal(state,[[1,2,1]]);state=submitRehearsal(state,[[1,2,1]]);expect(state.outcome).toBe('limit');expect(state.events).toHaveLength(6);expect(submitRehearsal(state,[[1,1,0]])).toBe(state);
 expect(finishRehearsal(startRehearsal('overlap')).outcome).toBe('walked');
});
test('@logic rehearsal exports contain both the conversation and full scoring rules, with a bounded bilingual reflection and registered reading identity',()=>{
 let state=askRehearsal(startRehearsal('opening'),'timing');state=submitRehearsal(state,[[1,1,0]]);
 for(const locale of ['en','zh'] as const){const report=rehearsalReport(state,'x'.repeat(900),locale);expect(report).toContain('160');expect(report).toContain('50 / 40 / 30 / 20 / 10');expect(report.endsWith('x'.repeat(600))).toBe(true);expect(report.endsWith('x'.repeat(601))).toBe(false);expect(rehearsalReport(submitRehearsal(startRehearsal('opening'),[[1,2,1]]),'',locale)).toContain(refusalText(['timing'],locale));}
 expect(readingItem('negotiation-room')?.path).toBe('/work/negotiation-room');expect(discussionPath('/zh/work/negotiation-room')).toBe('/work/negotiation-room');
});
for(const prefix of ['', '/zh'])test(`A rehearsal preserves questions, accepts a two-package proposal and exposes the review ${prefix||'en'}`,async({page})=>{
 await page.goto(prefix+'/work/negotiation-room');const desk=page.locator('.negotiation-rehearsal');await expect(desk).toHaveAttribute('data-enhanced','true');await desk.locator('.rehearsal-begin button').click();await desk.locator('.rehearsal-questions button').nth(1).click();await expect(desk.locator('.rehearsal-questions button').nth(1)).toBeDisabled();
 await desk.locator('.rehearsal-pair-toggle input').check();await desk.locator('.rehearsal-proposal button[type=submit]').click();await expect(desk.locator('.rehearsal-review')).toBeVisible();await expect(desk.locator('#rehearsal-review-title')).toBeFocused();
 await desk.locator('.rehearsal-review summary').click();await expect(desk.locator('.rehearsal-review tbody tr')).toHaveCount(45);await expect(desk.locator('.rehearsal-review tr[data-accepted]')).toHaveCount(3);
});

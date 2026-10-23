import {test,expect} from '@playwright/test';
import {allOffers,offerDefault,offerId,offerScore,offerFrontier,offerDominates,offerAcceptable,equivalentOffers,encodeOfferState,decodeOfferState,offerRecord,type OfferProfile} from '../../lib/offer-studio';
import {readingItem} from '../../lib/reading-catalogue';
import {discussionPath} from '../../lib/community';
import {fieldReadingTrails} from '../../lib/field-reading-trails';
test('@logic offer enumeration, independent scoring and strict dominance cover the complete discrete space',()=>{
 expect(allOffers).toHaveLength(45);expect(new Set(allOffers.map(offerId)).size).toBe(45);
 for(const profile of ['balanced','revision-first'] as OfferProfile[])for(const p of allOffers){
  const buyer=profile==='balanced'?[50-10*p[0],30-10*p[1],10*p[2]]:[30-6*p[0],[10,6,0][p[1]],30*p[2]];
  const seller=[10+10*p[0],15*p[1],20-10*p[2]];
  const expected=[buyer.reduce((a,b)=>a+b),seller.reduce((a,b)=>a+b)];expect(offerScore(p,profile)).toEqual(expected);
  expect(expected.every(n=>n>=0&&n<=100)).toBe(true);
  expect(offerDominates(p,p,profile)).toBe(false);
  for(const q of allOffers){const x=offerScore(q,profile);const dominates=x[0]>=expected[0]&&x[1]>=expected[1]&&(x[0]>expected[0]||x[1]>expected[1]);expect(offerDominates(q,p,profile)).toBe(dominates);}
  const alternatives=equivalentOffers(p,profile);expect(alternatives.every(q=>offerId(q)!==offerId(p)&&offerScore(q,profile)[0]===expected[0])).toBe(true);
 }
 for(const profile of ['balanced','revision-first'] as OfferProfile[]){const frontier=offerFrontier(profile);expect(frontier.length).toBeGreaterThan(0);for(const p of frontier)expect(allOffers.some(q=>offerDominates(q,p,profile))).toBe(false);}
});
test('@logic changed preferences and floors alter acceptance without rewriting pinned terms',()=>{
 const s=offerDefault();expect(offerScore(s.a!,s.profile)).toEqual([60,50]);expect(offerScore(s.b!,s.profile)).toEqual([60,60]);expect(offerDominates(s.b!,s.a!,s.profile)).toBe(true);
 expect(offerAcceptable(s.b!,s)).toBe(true);expect(offerAcceptable(s.b!,{...s,profile:'revision-first'})).toBe(false);
 expect(allOffers.filter(p=>offerAcceptable(p,{profile:'balanced',floors:[80,80]}))).toHaveLength(0);
 expect(offerAcceptable(s.b!,{...s,floors:[60,60]})).toBe(true);
});
test('@logic settings links round-trip strictly and reject malformed or excessive input',()=>{
 const s=offerDefault();expect(decodeOfferState(encodeOfferState(s))).toEqual(s);expect(decodeOfferState(encodeOfferState({...s,a:null,b:null}))).toEqual({...s,a:null,b:null});
 for(const patch of [{v:2},{profile:'unknown'},{draft:[5,0,0]},{draft:[0,0.5,0]},{a:[0,0]},{b:'x'},{floors:[55,56]},{floors:['55',55]}])expect(decodeOfferState(JSON.stringify({...s,v:1,...patch}))).toBeNull();
 for(const bad of ['null','[]','{}','{','x'.repeat(601)])expect(decodeOfferState(bad)).toBeNull();
 for(const locale of ['en','zh'] as const){expect(offerRecord(s,locale)).toContain('A:');expect(offerRecord(s,locale)).toContain('B:');}
 const item=readingItem('offer-studio')!;expect(item.path).toBe('/work/offer-studio');expect(discussionPath('/zh'+item.path)).toBe(item.path);expect(fieldReadingTrails.find(t=>t.id==='terms')!.stops[1].id).toBe(item.id);
});
for(const prefix of ['', '/zh'])test(`Offer studio compares pinned terms, shares state and handles an empty agreement region ${prefix||'en'}`,async({page})=>{
 await page.goto(prefix+'/work/offer-studio');const lab=page.locator('.offer-workbench');await expect(lab).toHaveAttribute('data-ready','true');
 await expect(lab.locator('.offer-verdict')).toContainText(prefix?'B 对双方':'B is at least');
 await lab.locator('.offer-profile button').nth(1).click();await expect(lab.locator('.offer-pins article').nth(1)).toContainText('54 / 60');
 await lab.locator('.offer-floors select').nth(0).selectOption('80');await lab.locator('.offer-floors select').nth(1).selectOption('80');await expect(lab.locator('.offer-feasible')).toContainText('0 / 45');
 await lab.locator('.offer-output button').last().click();await expect(lab.locator('.offer-profile button').first()).toHaveAttribute('aria-pressed','true');
 await lab.locator('.offer-catalogue summary').click();await expect(lab.locator('tbody tr')).toHaveCount(45);
 await lab.locator('.offer-table-filters button').nth(1).click();expect(await lab.locator('tbody tr').count()).toBeLessThan(45);
 const state={...offerDefault(),profile:'revision-first' as const,draft:[3,1,2] as const};await page.goto(prefix+'/work/offer-studio#offer='+encodeURIComponent(encodeOfferState(state)));await expect(lab.locator('.offer-controls select').first()).toHaveValue('3');await expect(lab.locator('.offer-profile button').nth(1)).toHaveAttribute('aria-pressed','true');
});
test('Offer studio keeps native reading and a complete model without JavaScript',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.goto('/zh/work/offer-studio');await expect(page.locator('.offer-current-terms')).toContainText('160');await page.locator('.offer-catalogue summary').click();await expect(page.locator('.offer-catalogue tbody tr')).toHaveCount(45);await expect(page.locator('.offer-controls select').first()).toBeDisabled();await expect(page.locator('.offer-model-rules')).toBeVisible();await context.close();
});

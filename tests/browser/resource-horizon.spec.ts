import { test, expect } from "@playwright/test";
import { bestCrewSchedule, cleanCrewState, crewCsv, crewLink, crewOrder, crewSchedule, defaultCrewState, readCrewLink, validCrewOrder, type CrewState } from "../../lib/delivery-crew";
import { deliveryBaseline, deliverySchedule, deliveryTasks, type DeliveryDurations } from "../../lib/delivery-sequence";
import { cleanDecisionRecord, decisionFields, decisionHref, readDecisionJournal, type DecisionRecord } from "../../lib/decision-journal";
import { defaultPitState, pitMatrix, pitPlans } from "../../lib/pit-wall";
import { pitHorizon, pitHorizonCsv } from "../../lib/pit-horizon";
import { validateWorkspace } from "../../lib/workspace";
import { encryptWorkspace, decryptWorkspace } from "../../lib/workspace-crypto";
// Independent event-state search. Explore subsets to start now and deliberately
// idle available crews until the next completion; no priority-list generator.
function eventOptimum(durations: DeliveryDurations, crews: number) {
  const memo = new Map<string,number>(), ids=deliveryTasks.map(task=>task.id), all=(1<<ids.length)-1;
  function solve(done: number, running: {i:number;left:number}[]):number {
    if(done===all)return 0;
    const key=done+'|'+running.map(x=>x.i+':'+x.left).sort().join(',');if(memo.has(key))return memo.get(key)!;
    const available=ids.flatMap((id,i)=>done&(1<<i)||running.some(x=>x.i===i)||!deliveryTasks[i].after.every(p=>done&(1<<ids.indexOf(p)))?[]:[i]);let best=Infinity;
    for(let mask=0;mask<(1<<available.length);mask++){
      const chosen=available.filter((_,i)=>mask&(1<<i));if(chosen.length+running.length>crews||!chosen.length&&!running.length)continue;
      const active=[...running,...chosen.map(i=>({i,left:durations[ids[i]]}))],step=Math.min(...active.map(x=>x.left));let nextDone=done;const next=[];
      for(const x of active){if(x.left===step)nextDone|=1<<x.i;else next.push({i:x.i,left:x.left-step});}
      best=Math.min(best,step+solve(nextDone,next));
    }
    memo.set(key,best);return best;
  }
  return solve(0,[]);
}
test('@logic finite crews reproduce baseline and expose the nine-day instructions scheduling choice',()=>{
  const base=defaultCrewState();expect(crewSchedule({...base,crews:1}).duration).toBe(19);expect(crewSchedule(base).duration).toBe(12);expect(crewSchedule({...base,crews:3}).duration).toBe(12);
  const durations={...deliveryBaseline,brief:9},current=crewSchedule({...base,durations}),best=bestCrewSchedule(durations,2);
  expect(deliverySchedule(durations).duration).toBe(14);expect(current.duration).toBe(17);expect(best.schedule.duration).toBe(15);expect(current.rows.find(row=>row.id==='brief')!.wait).toBe(3);expect(best.checked).toBe(8);expect(best.tiedOrders).toBeGreaterThan(0);
});
test('@logic exhaustive priority schedules match an independent event-state optimum',()=>{
  for(let sample=0;sample<18;sample++){
    const durations=Object.fromEntries(deliveryTasks.map((task,i)=>[task.id,1+(sample*97+i*i*31+i*sample*7)%19])) as DeliveryDurations;
    for(const crews of [1,2,3]){
      const best=bestCrewSchedule(durations,crews);expect(best.schedule.duration).toBe(eventOptimum(durations,crews));expect(best.schedule.duration).toBeGreaterThanOrEqual(deliverySchedule(durations).duration);
      expect(best.schedule.usage.every(n=>n<=crews&&n>=0)).toBe(true);
      for(const row of best.schedule.rows){expect(row.finish-row.start).toBe(durations[row.id]);expect(row.wait).toBe(row.start-row.ready);for(const id of row.after)expect(row.start).toBeGreaterThanOrEqual(best.schedule.rows.find(r=>r.id===id)!.finish);}
    }
  }
});
test('@logic capacity and duration bounds preserve a feasible complete schedule',()=>{
  for(const days of [1,20])for(const crews of [1,2,3]){const durations=Object.fromEntries(deliveryTasks.map(task=>[task.id,days])) as DeliveryDurations;const result=bestCrewSchedule(durations,crews).schedule;expect(result.duration).toBeLessThanOrEqual(7*days);expect(result.rows).toHaveLength(7);expect(result.usage.every(n=>n<=crews)).toBe(true);}
  const base=defaultCrewState();for(const value of [{...base,crews:0},{...base,crews:4},{...base,crews:1.5},{...base,order:[...base.order].reverse()},{...base,order:[...base.order.slice(0,6),'scope']},{...base,durations:{...base.durations,brief:21}},{...base,durations:{...base.durations,brief:1.5}}]){expect(cleanCrewState(value)).toBeNull();expect(()=>crewSchedule(value as CrewState)).toThrow();}
  expect(validCrewOrder(null)).toBe(false);expect(validCrewOrder(crewOrder())).toBe(true);
});
test('@logic resource links validate complete versioned settings and reject malformed inputs',()=>{
  const state={...defaultCrewState(),durations:{...deliveryBaseline,brief:9},order:bestCrewSchedule({...deliveryBaseline,brief:9},2).order},hash=crewLink(state);expect(readCrewLink(hash)).toEqual(state);
  for(const value of [hash.replace('v=1','v=2'),hash+'&crews=2',hash+'&extra=1',hash.replace('crews=2','crews=0'),hash.replace('&scope=2',''),hash.replace('brief=9','brief=9.5'),hash.replace('brief=9','brief=0'),'#crew='+'x'.repeat(769),hash.replace('order=scope','order=unknown')])expect(readCrewLink(value)).toBeNull();
  const csv=crewCsv(state,'zh');expect(csv).toContain('waiting_is_not_total_float');expect(csv.trim().split('\n')).toHaveLength(11);
});
test('@logic a third decision kind round-trips encrypted backups without changing older record semantics',async()=>{
  const entry:DecisionRecord={kind:'delivery-crew',state:defaultCrewState(),id:'crew-42',modelVersion:1,savedAt:'2026-10-21T04:00:00.000Z',reason:'先为写说明留人手 / prepare handoff'};
  expect(cleanDecisionRecord({...entry,token:'untrusted'})).toEqual(entry);expect(readDecisionJournal(JSON.stringify([entry]))).toEqual([entry]);expect(decisionFields(entry,'zh').map(row=>row[1])).toContain('12');
  for(const locale of ['en','zh'] as const){const url=decisionHref(entry,locale);expect(readCrewLink(url.slice(url.indexOf('#')))).toEqual(entry.state);expect(url).not.toContain(entry.reason);expect(url).not.toContain(entry.id);}
  const workspace=validateWorkspace({kind:'ljl-workspace',version:1,createdAt:entry.savedAt,data:{decisions:[entry]}}),password='fixture-password-resource-42';expect(await decryptWorkspace(await encryptWorkspace(workspace,password),password)).toEqual(workspace);
  const old={...entry,kind:'delivery',state:{...deliveryBaseline}};expect(cleanDecisionRecord(old)).toEqual(old);
});
test('@logic horizon scan reproduces every point calculation and retains exact ties',()=>{
  for(const futures of [['clear'],['traffic','fade'],['clear','traffic','fade']] as const){const state={...defaultPitState(),futures:[...futures]},rows=pitHorizon(state);expect(rows).toHaveLength(36);expect(rows[0].laps).toBe(5);expect(rows.at(-1)!.laps).toBe(40);
    for(const row of rows){const direct=pitMatrix({...state,laps:row.laps});expect(row.matrix).toEqual(direct);expect(row.recommended).toEqual(direct.filter(x=>x.recommended).map(x=>x.plan));expect(row.recommended.length).toBeGreaterThan(0);}
    expect(rows.find(row=>row.laps===state.laps)!.matrix).toEqual(pitMatrix(state));
  }
  const tie=pitHorizon({...defaultPitState(),futures:['clear'],pit:22}).find(row=>row.laps===16)!;expect(tie.recommended).toEqual(['stay','attack']);
  const csv=pitHorizonCsv(defaultPitState(),'en');expect(csv.trim().split('\n')).toHaveLength(3+36*pitPlans.length);expect(csv).toContain('not observed races or probabilities');
});

test('Resource schedule shares and restores complete settings and saves a separate journal kind',async({page})=>{
  await page.goto('/zh/work/service-planning');const lab=page.locator('.crew-lab');await lab.getByRole('button',{name:'试一例：操作说明要写九天',exact:true}).click();await expect(lab.locator('.crew-metrics')).toContainText('17');await lab.getByRole('button',{name:'采用最短工期的顺序',exact:true}).click();await expect(lab.locator('.crew-metrics>div').nth(1)).toContainText('15');await lab.locator('.decision-recorder textarea').fill('先保证交接材料');await lab.getByRole('button',{name:'保存当前设置与理由',exact:true}).click();await page.goto('/zh/account#decision-journal');await expect(page.locator('.decision-records')).toContainText('交付资源排班');await page.locator('.journal-record-actions a').first().click();await expect(page.locator('.crew-metrics>div').nth(1)).toContainText('15');await expect(page.locator('#crew-lab-title')).toBeFocused();await page.locator('.crew-controls select').selectOption('1');await expect(page.locator('.crew-metrics>div').nth(1)).toContainText('24');await page.evaluate(()=>window.dispatchEvent(new PopStateEvent('popstate')));await expect(page.locator('.crew-metrics>div').nth(1)).toContainText('15');
});

test('delivery bars remain selectable at 320px with enlarged text in both languages', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 840 });
  for (const prefix of ['', '/zh']) {
    await page.goto(prefix + '/work/service-planning');
    await page.evaluate(() => { document.documentElement.style.fontSize = '125%'; });
    const chosen = page.locator('.delivery-gantt').getByRole('button').first();
    await chosen.click();
    await expect(chosen).toHaveAttribute('aria-pressed', 'true');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
});

import {test,expect} from '@playwright/test';
import {raceAnalysis,type AnalysisLap} from '../../lib/race-analysis';
import {sectorPhaseBrakes,sectorPhaseCsv,sectorPhasePoint,sectorPhaseTrace} from '../../lib/sector-phase';
import {defaultFishingSession,planFishingSession,scheduleFishingWindows,sessionTargets,type FishingSession} from '../../lib/fishing-session';
import {sessionSensitivity,sessionSensitivityCsv} from '../../lib/session-sensitivity';
const sample=(t:number,brake=0)=>[t,120,50,brake,4];
const lap=(samples:number[][],duration=9):AnalysisLap=>({...raceAnalysis.laps[0],duration,sectors:[duration/3,duration/3,duration/3],samples});
test('@logic sector phase uses each lap’s own time, preserves actual sample times and selects the later exact tie',()=>{
 const a=lap([sample(3),sample(4),sample(5),sample(6)]),b=lap([sample(6),sample(9),sample(12)],18);
 const first=sectorPhasePoint(a,2,50)!,second=sectorPhasePoint(b,2,50)!;
 expect(first.requested).toBe(4.5);expect(second.requested).toBe(9);expect(first.observed!.sample[0]).toBe(5);expect(first.observed!.offset).toBe(.5);
 expect(sectorPhasePoint(lap([sample(2.99),sample(4.2)]),2,0)!.observed).toBeNull();
 expect(sectorPhasePoint(lap([sample(3),sample(6)]),2,50)!.observed).toBeNull();
});
test('@logic sector phase rejects broken time ordering and invalid signals without inventing zero observations',()=>{
 for(const bad of [lap([sample(5),sample(4)]),lap([sample(NaN)]),lap([sample(10)])])expect(sectorPhaseTrace(bad,2)).toBeNull();
 const zero=lap([[4.5,0,0,0,0]]),invalid=lap([[4.5,900,50,0,4]]);expect(sectorPhasePoint(zero,2,50)!.observed!.sample).toEqual([4.5,0,0,0,0]);expect(sectorPhasePoint(invalid,2,50)!.observed).toBeNull();
 expect(sectorPhasePoint(zero,2,101)).toBeNull();expect(sectorPhasePoint(zero,2,NaN)).toBeNull();
});
test('@logic brake markers require an observed adjacent off-to-on transition and exports retain source identity and offsets',()=>{
 const value=lap([sample(2.5),sample(3.5,100),sample(4,100),sample(4.5),sample(6.9,100)]),before=JSON.stringify(value);
 expect(sectorPhaseBrakes(value,2).map(p=>p.sample[0])).toEqual([3.5]);expect(sectorPhaseBrakes(lap([sample(2),sample(4.5,100)]),2)).toEqual([]);
 const csv=sectorPhaseCsv([value],2,50);expect(csv).toContain('not distance alignment');expect(csv).toContain('sample_offset_s');expect(csv).toContain(value.start);expect(JSON.stringify(value)).toBe(before);
 expect(()=>sectorPhaseCsv([value],2,-1)).toThrow();
});
const start=Date.UTC(2026,9,21),minute=60000,ids=sessionTargets.slice(0,3).map(f=>f.id);
const config:FishingSession={start,hours:2,attempt:10,buffer:5,fish:ids,required:null};
const candidates=ids.map((fish,i)=>({fish,values:[{start:start+[5,20,40][i]*minute,end:start+[20,35,55][i]*minute}]}));
test('@logic late readiness keeps the original deadline, preserves default scheduling and cannot start preparation early',()=>{
 const original=scheduleFishingWindows(config,candidates),explicit=scheduleFishingWindows(config,candidates,start);
 expect(explicit).toEqual(original);expect(original.visits).toHaveLength(3);
 const late=scheduleFishingWindows(config,candidates,start+10*minute);expect(late.visits).toHaveLength(2);expect(late.visits.every(v=>v.prepare>=start+10*minute&&v.end<=start+2*3600000)).toBe(true);
 expect(scheduleFishingWindows(config,candidates,start+2*3600000).visits).toEqual([]);
 for(const ready of [start-minute,start+1,start+2*3600000+minute,NaN])expect(()=>scheduleFishingWindows(config,candidates,ready)).toThrow();
});
test('@logic session sensitivity counts are monotone as arrival or preparation increases, with explicit required-target failure',()=>{
 const plan=scheduleFishingWindows(config,candidates),before=JSON.stringify(plan),result=sessionSensitivity(plan);
 expect(result.baseline.plan).toEqual(plan);expect(result.cells).toHaveLength(25);expect(result.cells.every(c=>c.deadline===start+2*3600000)).toBe(true);
 const count=(delay:number,buffer:number)=>result.cells.find(c=>c.delay===delay&&c.buffer===buffer)!.plan.visits.length;
 expect(count(0,5)).toBe(3);expect(count(10,5)).toBe(2);expect(count(30,30)).toBe(0);
 for(const buffer of result.buffers)for(let i=1;i<result.delays.length;i++)expect(count(result.delays[i],buffer)).toBeLessThanOrEqual(count(result.delays[i-1],buffer));
 for(const delay of result.delays)for(let i=1;i<result.buffers.length;i++)expect(count(delay,result.buffers[i])).toBeLessThanOrEqual(count(delay,result.buffers[i-1]));
 const required=scheduleFishingWindows({...config,required:ids[0]},candidates),grid=sessionSensitivity(required);expect(grid.cells.find(c=>c.delay===10&&c.buffer===5)!.plan.feasible).toBe(false);expect(JSON.stringify(plan)).toBe(before);
});
test('@logic sensitivity preserves custom preparation rows and exports every cell with its fixed deadline',()=>{
 const plan=scheduleFishingWindows({...config,buffer:7},candidates),result=sessionSensitivity(plan);expect(result.buffers).toContain(7);expect(result.cells).toHaveLength(30);expect(result.baseline.plan).toEqual(plan);
 const csv=sessionSensitivityCsv(result.cells);expect(csv.trim().split('\r\n')).toHaveLength(32);expect(csv).toContain('fixed original deadline');expect(csv).toContain('target_ids');expect(csv).toContain(ids.join(';'));expect(csv).toContain(new Date(start+2*3600000).toISOString());
 const real=sessionSensitivity(planFishingSession(defaultFishingSession()));expect(real.cells.length).toBeLessThanOrEqual(30);expect(real.cells.every(c=>c.plan.visits.every(v=>v.prepare>=c.ready&&v.end<=c.deadline))).toBe(true);
});
for(const prefix of ['', '/zh'])test(`Sector phase and session sensitivity retain bounded controls and drill-down ${prefix||'en'}`,async({page})=>{
 await page.goto(prefix+'/formula-1/telemetry');const phase=page.locator('.sector-phase');await phase.locator('summary').first().click();await phase.locator('.phase-sectors button').first().click();await phase.locator('.phase-presets button').nth(3).click();await expect(phase.locator('output')).toContainText('75.0%');await expect(phase.locator('.phase-observations article')).toHaveCount(2);
 await page.goto(prefix+'/gaming/fish-watch');const sensitivity=page.locator('.session-sensitivity');await sensitivity.locator('summary').click();await sensitivity.locator('tbody tr').last().locator('button').last().click();await expect(sensitivity.locator('button[aria-pressed=true]')).toHaveCount(1);await expect(sensitivity.locator('[role=status]')).toContainText('30');
});

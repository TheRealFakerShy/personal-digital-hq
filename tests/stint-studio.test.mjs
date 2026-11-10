import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
const compile=s=>ts.transpileModule(s,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const csv={};new Function('exports',compile(await readFile('lib/csv-row.ts','utf8')))(csv);
const m={};new Function('exports','require',compile(await readFile('lib/stint-studio.ts','utf8')))(m,()=>csv);
const {defaultStint,stintPresets,cloneStint,simulateStint,stintAt,stintScan,stintBridge,validStint,stintHash,stintRecipe,readStint,stintCsv,stintNotes}=m;
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,`${a} ≠ ${b}`);
// Independent closed form for the no-following case; sum tyre ages arithmetically.
function analytic(s,plan,offset=0){const old=plan.stop||s.laps,fresh=s.laps-old,profiles={S:[-.8,.22],M:[0,.12],H:[.55,.07]},[pace,wear]=profiles[plan.compound];const oldAge=old*s.initialAge+old*(old-1)/2,newAge=fresh*(fresh-1)/2;const stop=plan.stop?s.pitLoss*(s.windowFrom&&plan.stop>=s.windowFrom&&plan.stop<=s.windowTo?s.pitPercent/100:1):0;return offset+s.laps*90-.03*s.laps*(s.laps-1)/2+.12*s.wear/100*oldAge+pace*fresh+wear*s.wear/100*newAge+stop+(plan.stop?s.outlapLoss:0);}
test('no-following timing matches an independent closed form across horizons, ages, tyres and stops',()=>{
  for(const laps of [5,20,40])for(const age of [0,8,20])for(const wear of [50,100,200])for(const compound of ['S','M','H'])for(const stop of [0,1,Math.floor(laps/2),laps-1]){const s={...cloneStint(defaultStint),laps,initialAge:age,wear,trafficLoss:0,a:{stop,compound},b:{stop:Math.min(10,laps-1),compound:'H'}};const r=simulateStint(s);close(r.a.at(-1).end,analytic(s,s.a));close(r.b.at(-1).end,analytic(s,s.b,s.gap));close(r.gap,analytic(s,s.a)-analytic(s,s.b,s.gap));}
});
test('stops use old tyres through the selected lap, then reset age and charge the out-lap exactly once',()=>{
  const s=cloneStint(defaultStint),r=simulateStint(s),stop=r.a[5],out=r.a[6];assert.equal(stop.compound,'M');assert.equal(stop.age,13);assert.equal(stop.pit,20);assert.equal(stop.outlap,0);assert.equal(out.compound,'S');assert.equal(out.age,0);assert.equal(out.outlap,1);assert.equal(r.a[7].age,1);assert.equal(r.a[7].outlap,0);
  const no=simulateStint({...s,a:{stop:0,compound:'S'}});assert.ok(no.a.every(row=>row.compound==='M'&&row.pit===0&&row.outlap===0));
});
test('reduced-loss windows apply only at the chosen end-of-lap stop, including a zero-loss tyre change',()=>{
  const s={...cloneStint(defaultStint),trafficLoss:0,windowFrom:6,windowTo:8,pitPercent:40};const r=simulateStint(s);close(r.a[5].pit,8);close(r.b[9].pit,20);close(r.a.at(-1).end,analytic(s,s.a));
  const zero=simulateStint({...s,pitPercent:0});assert.equal(zero.a[5].pit,0);assert.equal(zero.a[6].compound,'S');assert.equal(zero.a[6].age,0);assert.equal(zero.a[6].outlap,1);close(zero.a[5].driveEnd,zero.a[5].end);assert.equal(stintAt(zero.a,zero.a[5].end).phase,'running');
});
test('following penalties use one shared previous-lap snapshot and swapping equal-start cars preserves symmetry',()=>{
  const r=simulateStint(defaultStint);assert.deepEqual(r.b.slice(0,4).map(row=>row.traffic),[.4,.4,.4,0]);assert.deepEqual(r.a.slice(0,4).map(row=>row.traffic),[0,0,0,0]);
  const s={...cloneStint(defaultStint),gap:0},a=simulateStint(s),b=simulateStint({...s,a:s.b,b:s.a});close(a.gap,-b.gap);a.rows.forEach((row,i)=>{close(row.a.end,b.rows[i].b.end);close(row.b.end,b.rows[i].a.end);});
  const equal=simulateStint({...s,a:{stop:6,compound:'M'},b:{stop:6,compound:'M'}});assert.equal(equal.winner,'tie');assert.ok(equal.rows.every(row=>row.a.traffic===0&&row.b.traffic===0));
});
test('replay boundaries distinguish approach, running, pit holds, next-lap reset and finish',()=>{
  const r=simulateStint(defaultStint),stop=r.a[5];assert.equal(stintAt(r.b,0).phase,'approach');assert.ok(stintAt(r.b,0).progress<0);assert.equal(stintAt(r.b,defaultStint.gap).progress,0);assert.equal(stintAt(r.a,stop.driveEnd-.001).phase,'running');assert.equal(stintAt(r.a,stop.driveEnd).phase,'pit');assert.equal(stintAt(r.a,stop.driveEnd+stop.pit/2).progress,6);const next=stintAt(r.a,stop.end);assert.equal(next.phase,'running');assert.equal(next.record.age,0);assert.equal(next.record.lap,7);assert.equal(stintAt(r.a,r.duration).phase,'finished');assert.equal(stintAt(r.a,r.duration).progress,20);assert.equal(stintAt(r.a,NaN),null);
});
test('scan recomputes each A stop, preserves the B plan and retains all minimum-gap ties',()=>{
  const s={...cloneStint(defaultStint),trafficLoss:0},rows=stintScan(s);assert.equal(rows.length,s.laps);for(const row of rows){close(row.a,analytic(s,{...s.a,stop:row.stop}));close(row.b,analytic(s,s.b,s.gap));}const best=Math.min(...rows.map(row=>row.gap));assert.ok(rows.filter(row=>row.best).every(row=>Math.abs(row.gap-best)<1e-7));
  const tie={...cloneStint(defaultStint),laps:5,gap:0,initialAge:0,trafficLoss:0,outlapLoss:0,windowFrom:1,windowTo:4,pitPercent:0,a:{stop:2,compound:'M'},b:{stop:2,compound:'M'}};assert.deepEqual(stintScan(tie).filter(row=>row.best).map(row=>row.stop),[2,3]);
});
test('all presets and accepted boundary scenarios conserve cumulative time and have valid interpolation',()=>{
  for(const s of [...stintPresets,{...stintBridge(40,35),initialAge:20,wear:200},{...stintBridge(5,10),outlapLoss:0,gap:0}]){const r=simulateStint(s);for(const [i,rows]of [r.a,r.b].entries()){let total=i?s.gap:0;for(const row of rows){assert.ok(row.running>0);close(row.start,total);total+=row.running+row.pit;close(row.end,total);assert.ok(Number.isFinite(row.end));}for(let j=0;j<=20;j++){const point=stintAt(rows,r.duration*j/20);assert.ok(Number.isFinite(point.progress));assert.ok(point.progress<=s.laps);}}}
});
test('bridge, versioned settings and records preserve exact assumptions while rejecting malformed inputs',()=>{
  for(const [laps,pitLoss]of [[5,10],[22,20],[40,35]]){const s=stintBridge(laps,pitLoss);assert.equal(validStint(s),true);assert.equal(s.laps,laps);assert.equal(s.pitLoss,pitLoss);assert.ok(s.a.stop<laps&&s.b.stop<laps);}
  for(const s of stintPresets){assert.deepEqual(readStint(stintRecipe(s)),s);assert.deepEqual(readStint(stintHash(s)),s);}
  for(const patch of [{laps:4},{laps:41},{gap:.1},{trafficLoss:.05},{wear:55},{windowFrom:6,windowTo:5},{windowFrom:0,windowTo:1},{a:{stop:20,compound:'S'}},{b:{stop:5,compound:'toString'}}])assert.equal(validStint({...defaultStint,...patch}),false);
  for(const raw of ['#stint=%','null','{}','x'.repeat(4001),JSON.stringify({v:2,settings:defaultStint})])assert.equal(readStint(raw),null);
  const s=cloneStint(defaultStint);s.a.stop=0;assert.equal(defaultStint.a.stop,6);const csv=stintCsv(defaultStint);assert.equal(csv.split('\r\n').length,21);assert.match(csv,/"A_traffic_s"/);assert.match(csv,/"B_end_s"/);const notes=stintNotes(defaultStint,false,s);assert.equal((notes.match(/^# /gm)||[]).length,1);assert.ok(notes.includes('Pinned reference'));assert.ok(notes.includes(stintRecipe(s)));
});

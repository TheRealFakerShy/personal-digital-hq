import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
const compile=s=>ts.transpileModule(s,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const m={};new Function('exports',compile(await readFile('lib/apex-circuit.ts','utf8')))(m);
const peer={};new Function('exports',compile(await readFile('lib/apex-peer.ts','utf8')))(peer);
const {APEX_STEP,apexGeometry,apexPosition,apexTracks,apexAi,createApex,defaultApex,stepApex,apexOrder,validApexRace,readApexSave,apexGhost}=m;
function drive(setup,input,seconds=600){let race=createApex(setup,2);for(let t=0;t<seconds*60+181&&race.phase!=='finished';t++)race=stepApex(race,{...input(race)},APEX_STEP);return race;}
test('sampled circuits are closed, finite, arc-length ordered and periodic',()=>{
  for(const track of apexTracks){const g=apexGeometry(track.id);assert.ok(g.length>1500&&g.length<4000);assert.ok(g.path.endsWith('Z'));assert.equal(g.points[0].distance,0);for(let i=0;i<g.points.length;i++){const p=g.points[i];assert.ok(p.safe>=31&&p.safe<=88);if(i)assert.ok(p.distance>g.points[i-1].distance);}for(const d of [-35,0,82,600]){const a=apexPosition(g,d),b=apexPosition(g,d+g.length);assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<1e-8);}}
});
test('grid has randomised distinct colours and correct human counts in all modes',()=>{
  for(const mode of ['solo','local','peer']){const a=createApex({...defaultApex,mode},0),b=createApex({...defaultApex,mode},1);assert.equal(new Set(a.cars.map(c=>c.colour)).size,6);assert.notEqual(a.cars[0].colour,b.cars[0].colour);assert.equal(a.cars.filter(c=>c.human).length,mode==='solo'?1:2);assert.ok(validApexRace(a));}
});
test('countdown does not move cars and throttle matches an independent acceleration recurrence',()=>{
  let r=createApex(defaultApex);for(let i=0;i<100;i++)r=stepApex(r,{'car-0':{gas:true,brake:false,boost:false}});assert.equal(r.cars[0].distance,0);assert.equal(r.cars[0].speed,0);r={...r,time:0,phase:'racing'};const original=JSON.stringify(r);for(let i=0;i<60;i++)r=stepApex(r,{'car-0':{gas:true,brake:false,boost:false}});assert.ok(Math.abs(r.cars[0].speed-112*(1-(1-17/112/60)**60))<1e-8);assert.equal(JSON.parse(original).cars[0].speed,0);
});
test('braking overrides boost, regenerates energy and local inputs remain independent',()=>{
  let r=createApex({...defaultApex,mode:'local'});r.time=0;r.phase='racing';r.cars[0].speed=20;r.cars[0].energy=40;r.cars[1].energy=40;const n=stepApex(r,{'car-0':{gas:true,brake:true,boost:true},'car-1':{gas:true,brake:false,boost:true}});assert.ok(n.cars[0].speed<20);assert.ok(n.cars[0].energy>40);assert.ok(n.cars[1].speed>0);assert.ok(n.cars[1].energy<40);assert.equal(r.cars[0].speed,20);
});
test('overspeed causes a finite recovery hold and increments the incident count once',()=>{
  const r=createApex(defaultApex),g=apexGeometry('marina'),corner=g.points.find(p=>p.safe<45);assert.ok(corner);r.time=0;r.phase='racing';r.cars[0].distance=corner.distance;r.cars[0].speed=90;const n=stepApex(r,{}),a=n.cars[0];assert.equal(a.incidents,1);assert.ok(a.recovery>0);const next=stepApex(n,{}).cars[0];assert.equal(next.incidents,1);assert.equal(next.distance,a.distance);assert.ok(next.recovery<a.recovery);
});
test('all circuits and AI levels finish through the same physics, with Expert faster than Rookie',()=>{
  for(const track of apexTracks){const times=[];for(const difficulty of [0,1,2,3]){const r=drive({...defaultApex,track:track.id,difficulty},r=>({'car-0':apexAi(r,r.cars[0])}));assert.equal(r.phase,'finished');assert.ok(validApexRace(r));assert.ok(r.cars.every(c=>c.finish!==null&&c.lapTimes.length===3));assert.ok(r.cars.every(c=>Math.abs(c.lapTimes.reduce((a,b)=>a+b,0)-c.finish)<1e-6));times.push(r.cars[0].finish);}assert.ok(times[3]<times[0],JSON.stringify(times));}
});
test('reading corners beats holding throttle throughout the default race',()=>{
  const careful=drive(defaultApex,r=>({'car-0':apexAi(r,r.cars[0])})),flat=drive(defaultApex,()=>({'car-0':{gas:true,brake:false,boost:false}}));assert.ok(careful.cars[0].finish<flat.cars[0].finish);assert.ok(flat.cars[0].incidents>careful.cars[0].incidents);
});
test('finish ordering uses exact crossing times and finished state is stable',()=>{
  const r=createApex(defaultApex),g=apexGeometry('marina');r.time=150;r.phase='racing';r.cars.forEach((c,i)=>{c.distance=g.length*3-.01*(i+1);c.speed=20;c.lapStart=100;c.lapTimes=[50,50];});const n=stepApex(r,{});assert.equal(n.phase,'finished');assert.ok(n.cars[0].finish<n.time);assert.equal(apexOrder(n)[0].id,'car-0');assert.strictEqual(stepApex(n,{}),n);assert.throws(()=>stepApex(r,{},Infinity));
});
test('saves round-trip paused solo state and bounded traces while rejecting corruption',()=>{
  const r=createApex(defaultApex),save={v:1,setup:defaultApex,best:[{track:'marina',laps:3,difficulty:1,time:100,name:'Racer',trace:[[0,0],[1,10],[2,25]]}],resume:r};assert.deepEqual(readApexSave(JSON.stringify(save)),save);assert.equal(apexGhost(save.best[0].trace,.5),5);assert.equal(apexGhost(save.best[0].trace,-1),null);assert.equal(apexGhost(save.best[0].trace,10),25);assert.equal(readApexSave('{'),null);assert.equal(readApexSave(JSON.stringify({...save,resume:{...r,setup:{...r.setup,mode:'peer'}}})),null);assert.equal(readApexSave(JSON.stringify({...save,best:[{...save.best[0],trace:[[1,3],[0,2]]}]})),null);assert.equal(validApexRace({...r,cars:r.cars.map((c,i)=>i?c:{...c,speed:NaN})}),false);
});
test('manual signalling admits bounded SDP offers and answers only',()=>{
  const signal={v:1,type:'offer',sdp:'v=0\r\na=candidate:example'};assert.deepEqual(peer.readApexSignal(JSON.stringify(signal)),signal);for(const raw of ['{','x'.repeat(50001),JSON.stringify({...signal,type:'other'}),JSON.stringify({...signal,sdp:'unrelated'})])assert.equal(peer.readApexSignal(raw),null);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
const compile=s=>ts.transpileModule(s,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
const model={};new Function('exports',compile(await readFile('lib/apex-circuit.ts','utf8')))(model);
const csv={};new Function('exports',compile(await readFile('lib/csv-row.ts','utf8')))(csv);
const replay={};new Function('exports','require',compile(await readFile('lib/apex-replay.ts','utf8')))(replay,name=>name.includes('csv-row')?csv:model);
const room={};new Function('exports','require',compile(await readFile('server/apex-room-service.ts','utf8')))(room,name=>name.includes('apex-replay')?replay:model);
const client={};new Function('exports','require',compile(await readFile('lib/apex-room-client.ts','utf8')))(client,name=>name.includes('apex-replay')?replay:model);
const {ApexRoomService,apexAgentHandler}=room,{defaultApex,apexAi,apexGeometry,validApexRace}=model;
const code='ABCDEFGH',token=n=>n.toString(16).padStart(32,'0');
function harness(){let now=100000,id=0;const service=new ApexRoomService(()=>now,()=>`id-${++id}`);const run=(n,action,extra={},roomCode=code)=>service.execute({v:2,code:roomCode,token:token(n),action,...extra});return {run,tick:ms=>now+=ms,now:()=>now,service};}
function grid(count=2){const h=harness();h.run(1,'create',{name:'Host',setup:defaultApex});for(let i=2;i<=count;i++)h.run(i,'join',{name:`Driver ${i}`});return h;}
test('six independent sessions join one room with distinct seats and no token disclosure',()=>{
  const h=grid(6),s=h.run(1,'sync');assert.equal(s.players.length,6);assert.equal(new Set(s.players.map(p=>p.slot)).size,6);assert.equal(new Set(s.players.map(p=>p.colour)).size,6);assert.equal(s.host,s.you);assert.equal(JSON.stringify(s).includes('"token"'),false);assert.ok(client.validRoomSnapshot(s));assert.throws(()=>h.run(7,'join',{name:'Seven'}),/room-full/);
});
test('creating and joining are idempotent for an existing device, while room collisions are rejected',()=>{const h=grid();const a=h.run(1,'create',{name:'Host',setup:defaultApex}),b=h.run(2,'join',{name:'Again'});assert.equal(a.players.length,2);assert.equal(b.players.length,2);assert.throws(()=>h.run(3,'create',{name:'Other',setup:defaultApex}),/code-taken/);});
test('all drivers must be present and ready; only the current host may start or change settings',()=>{
  const h=grid(3);assert.throws(()=>h.run(2,'start'),/host-only/);assert.throws(()=>h.run(1,'start'),/not-ready/);for(let i=1;i<=3;i++)h.run(i,'ready',{ready:true});h.run(1,'settings',{setup:{...defaultApex,track:'ridge'}});assert.equal(h.run(1,'sync').players.some(p=>p.ready),false);for(let i=1;i<=3;i++)h.run(i,'ready',{ready:true});const start=h.run(1,'start');assert.equal(start.race.setup.humans,3);assert.equal(start.race.cars.filter(c=>c.human).length,3);assert.equal(start.race.time,-3);assert.ok(validApexRace(start.race));assert.throws(()=>h.run(4,'join',{name:'Late'}),/race-started/);
});
test('the same authoritative clock and separate controls are shared by all devices',()=>{
  const h=grid();h.run(1,'ready',{ready:true});h.run(2,'ready',{ready:true});h.run(1,'start');for(let n=0;n<42;n++){h.tick(100);h.run(1,'sync',{sequence:n,input:{gas:true,brake:false,boost:false}});h.run(2,'sync',{sequence:n,input:{gas:false,brake:false,boost:false}});}const a=h.run(1,'sync'),b=h.run(2,'sync');assert.equal(a.race.time,b.race.time);assert.deepEqual(a.race,b.race);assert.ok(a.race.cars[0].speed>10);assert.equal(a.race.cars[1].speed,0);assert.ok(a.race.cars[0].distance>a.race.cars[1].distance);
});
test('input replay is ignored and reconnect acknowledgement advances the client sequence',()=>{const h=grid();h.run(1,'sync',{sequence:90,input:{gas:true,brake:false,boost:false}});const s=h.run(1,'sync',{sequence:20,input:{gas:false,brake:true,boost:false}});assert.equal(s.ack,90);assert.equal(h.run(1,'join',{name:'Reload'}).ack,90);assert.throws(()=>h.run(1,'sync',{sequence:91,input:{gas:'yes',brake:false,boost:false}}),/invalid-input/);});
test('a missing host hands control to a present driver and a returning driver retains the same seat',()=>{
  const h=grid(),host=h.run(1,'sync'),guest=h.run(2,'sync');h.tick(7000);const elected=h.run(2,'sync');assert.equal(elected.host,guest.you);assert.equal(h.run(1,'join',{name:'Host'}).you,host.you);assert.throws(()=>h.run(1,'settings',{setup:defaultApex}),/host-only/);
});
test('stale controls brake, disconnected drivers are taken over, and live race participants are not removed',()=>{
  const h=grid();for(let i=1;i<=2;i++)h.run(i,'ready',{ready:true});h.run(1,'start');for(let n=0;n<40;n++){h.tick(125);h.run(1,'sync',{sequence:n,input:{gas:true,brake:false,boost:false}});h.run(2,'sync',{sequence:n,input:{gas:true,brake:false,boost:false}});}const before=h.run(2,'sync');h.tick(1000);h.run(1,'sync');const brake=h.run(1,'sync');assert.ok(brake.race.cars[1].speed<before.race.cars[1].speed);for(let n=0;n<50;n++){h.tick(125);h.run(1,'sync');}const taken=h.run(1,'sync');assert.equal(taken.players[1].autopilot,true);assert.equal(taken.players.length,2);const restored=h.run(2,'join',{name:'Back'});assert.equal(restored.players[1].autopilot,false);assert.equal(restored.players[1].id,before.you);
});
test('host pause freezes shared time and resume clears held controls',()=>{const h=grid();for(let i=1;i<=2;i++)h.run(i,'ready',{ready:true});h.run(1,'start');h.tick(1000);const pause=h.run(1,'pause',{paused:true});h.tick(2000);assert.equal(h.run(2,'sync').race.time,pause.race.time);assert.throws(()=>h.run(2,'pause',{paused:false}),/host-only/);h.run(1,'pause',{paused:false});h.tick(200);assert.ok(h.run(2,'sync').race.time>pause.race.time);});
test('six human cars finish an entire race and rematch keeps members with fresh readiness',()=>{
  const h=grid(6);for(let i=1;i<=6;i++)h.run(i,'ready',{ready:true});let s=h.run(1,'start');for(let n=0;n<4000&&s.race.phase!=='finished';n++){h.tick(125);for(let i=1;i<=6;i++)s=h.run(i,'sync',{sequence:n,input:apexAi(s.race,s.race.cars[i-1])});}
  assert.equal(s.race.phase,'finished');assert.ok(s.race.cars.every(c=>c.finish!==null));const next=h.run(1,'rematch');assert.equal(next.race,null);assert.equal(next.players.length,6);assert.ok(next.players.every(p=>!p.ready));
});
test('different rooms are isolated, idle rooms expire, and active rooms survive unrelated traffic',()=>{const h=grid();h.run(3,'create',{name:'Elsewhere',setup:defaultApex},'JKLMNPQR');assert.equal(h.run(3,'sync',{},'JKLMNPQR').players.length,1);assert.equal(h.run(1,'sync').players.length,2);h.tick(240001);assert.throws(()=>h.run(1,'sync'),/room-ended/);});
test('the deployable Agent adapter enforces method, sticky route, body bounds and private errors',async()=>{
  const h=harness(),body={v:2,action:'create',code,token:token(1),name:'Host',setup:defaultApex};const req=body=>({conversation_id:`apex2-${code}`,request:{method:'POST',body}});
  const response=apexAgentHandler(h.service,req(body));assert.equal(response.status,200);assert.ok(client.validRoomSnapshot(await response.json()));assert.equal(response.headers.get('Cache-Control'),'no-store, max-age=0');assert.equal(apexAgentHandler(h.service,{...req(body),conversation_id:'wrong'}).status,400);assert.equal(apexAgentHandler(h.service,{request:{method:'GET'}}).status,405);assert.equal(apexAgentHandler(h.service,req('{')).status,400);assert.equal(apexAgentHandler(h.service,req({...body,extra:'x'.repeat(5100)})).status,400);
});
test('client session parsing and snapshot validation reject credentials in URLs and malformed race data',()=>{assert.ok(client.readRoomSession(JSON.stringify({code,token:token(1)})));assert.equal(client.readRoomSession('{'),null);assert.equal(client.readRoomSession(JSON.stringify({code:'bad',token:token(1)})),null);const s=grid().run(1,'sync');assert.equal(client.validRoomSnapshot({...s,race:{time:NaN}}),false);assert.equal(client.validRoomSnapshot({...s,players:[s.players[0],s.players[0]]}),false);assert.equal(apexGeometry('marina').length>0,true);});

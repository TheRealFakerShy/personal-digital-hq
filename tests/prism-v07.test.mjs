import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Catalog,objective} from '../public/prism/core.js';
import {fromExternal,acceptExternal,toAsvel,restoreSyncedAsvelAllocation} from '../public/prism/transfer.js';
import {normalizeAppearance,themes} from '../public/prism/appearance.js';
import {statAnalysis} from '../public/prism/stat-analysis.js';
const json=p=>JSON.parse(fs.readFileSync(p)),manifest=json('public/prism/data/manifest.json'),common=JSON.parse(gunzipSync(fs.readFileSync('public/prism/data/'+manifest.common.file)));
const catalog=job=>new Catalog({...common,items:JSON.parse(gunzipSync(fs.readFileSync('public/prism/data/'+manifest.chunks[manifest.jobs[job]].file)))});
const fixtures=json('tests/fixtures/prism-v07-comparison.json');

test('synced Asvel discrete relic values restore only a unique legal native allocation',async()=>{
 const c=catalog('MCH'),raw=await fromExternal('https://asvel.github.io/ffxiv-gearing/?'+fixtures[1].token,common),p=acceptExternal(c,raw),weapon=p.entries.mainhand;
 assert.equal(weapon.id,39927);assert.deepEqual(weapon.customStats,{CRT:293,DHT:293,DET:72});assert.equal(p.scenario.effective_level,90);assert.equal(p.scenario.item_level_sync,635);
 const view=c.preview(p.scenario,p.entries,p.food_id);for(const k of ['CRT','DHT'])assert.equal(view.items.mainhand.stats[k],287);assert.equal(view.items.mainhand.stats.DET,72);
 assert.deepEqual(c.parse(p).entries,p.entries);assert.deepEqual(acceptExternal(c,await fromExternal(toAsvel(c,p),common)).entries,p.entries);
 const g=c.items.get(39927),scenario=p.scenario,native={CRT:293,DHT:293,DET:72};assert.equal(restoreSyncedAsvelAllocation(c,g,scenario,native),native);
 const forged={CRT:286,DHT:287,DET:72};assert.equal(restoreSyncedAsvelAllocation(c,g,scenario,forged),forged);
 const invalid=structuredClone(raw);invalid.entries.find(x=>x.id===39927).customStats=forged;assert.throws(()=>acceptExternal(c,invalid),/每条属性/);
 const unsynced=structuredClone(raw);unsynced.scenario.item_level_sync=null;assert.throws(()=>acceptExternal(c,unsynced),/每条属性/);
 const project=structuredClone(p);project.entries.mainhand.customStats={CRT:287,DHT:287,DET:72};assert.throws(()=>c.parse(project),/每条属性/);
 const partial={CRT:287,DHT:287};assert.equal(restoreSyncedAsvelAllocation(c,g,scenario,partial),partial);
 // At a very low cap every native large/small assignment projects identically.
 const ambiguous={CRT:10,DHT:10,DET:10},mock={target:()=>1,cap:()=>({CRT:10,DHT:10,DET:10,SKS:10}),d:c.d};assert.equal(restoreSyncedAsvelAllocation(mock,g,scenario,ambiguous),ambiguous);
});

test('same-food fixture separates job-reference ranking from a generic attack without tuning the objective',async()=>{
 const c=catalog('MCH'),sets=[];for(const f of fixtures)sets.push(acceptExternal(c,await fromExternal('https://asvel.github.io/ffxiv-gearing/?'+f.token,common)));
 assert.equal(sets[0].food_id,null);assert.equal(sets[1].food_id,49240);
 const p=sets.map(x=>c.preview(x.scenario,x.entries,49240));const a=sets.map((x,i)=>statAnalysis(c,x.scenario,p[i]));
 assert.ok(a[0].score>a[1].score);assert.ok(a[0].normal_hit<a[1].normal_hit);
 assert.ok(Math.abs(a[0].score-335111.754467)<.00001);assert.ok(Math.abs(a[1].score-334463.879430)<.00001);
 const percentage=100*(a[0].score/a[1].score-1);assert.ok(percentage>.19&&percentage<.20);
 const before=structuredClone(p[0]),s=sets[0].scenario,analysis=statAnalysis(c,s,p[0]);assert.deepEqual(before,p[0]);assert.equal(analysis.score,objective(c,s,p[0]));assert.ok(analysis.gains.every(x=>x.score_gain>0&&x.hit_gain>0));
 // These independent values catch stale direct-rate effects in hypothetical DH.
 assert.ok(Math.abs(analysis.gains.find(x=>x.stat==='DHT').score_gain-.239)<.02);
});

test('stat experiments preserve current preview and exact tier floors across jobs and level sync',()=>{
 for(const job of 'PLD WAR DRK GNB MNK DRG NIN SAM RPR VPR BRD MCH DNC BLM SMN RDM PCT WHM SCH AST SGE'.split(' ')){
 const c=catalog(job);for(const level of [70,80,90,100]){const s=c.scenario({job,effective_level:level}),g=c.query(s,'mainhand','',795).find(x=>!x.customizable),p=c.preview(s,{mainhand:{id:g.id,materias:[]}}),before=structuredClone(p),a=statAnalysis(c,s,p),l=common.levels[level];assert.equal(a.score,objective(c,s,p));assert.deepEqual(p,before);assert.ok(a.gains.every(x=>Number.isFinite(x.score_gain)&&x.score_gain>=0));
 for(const[key,n,next]of [['DET',140,a.next_det],['DHT',550,a.next_dh],['DHT',140,a.next_guaranteed_dh]]){const base=key==='DET'?l.main:l.sub,old=Math.floor(n*(p.stats[key]-base)/l.div);assert.equal(Math.floor(n*(p.stats[key]+next-base)/l.div),old+1);assert.equal(Math.floor(n*(p.stats[key]+next-1-base)/l.div),old);}
 }}
 const c=catalog('MCH'),s=c.scenario({job:'MCH'});assert.equal(statAnalysis(c,s,c.preview(s,{})),null);
});

test('appearance migration preserves job preferences and clamps settings without erasing old styles',()=>{
 for(const theme of themes){const raw={design:theme.id,background:theme.scene,job:'MCH',layout:'list',motion:'subtle',width:'focused',font:'prism-serif',sceneStrength:61},p=normalizeAppearance(raw);assert.deepEqual(normalizeAppearance(JSON.parse(JSON.stringify(p))),p);for(const key of Object.keys(raw))assert.equal(p[key],raw[key]);}
 assert.ok(themes.length>=10);assert.equal(normalizeAppearance({sceneStrength:400}).sceneStrength,70);assert.equal(normalizeAppearance({sceneStrength:-1}).sceneStrength,0);assert.equal(normalizeAppearance({sceneStrength:'bad'}).sceneStrength,38);assert.equal(normalizeAppearance({motion:'bad'}).motion,'system');assert.equal(normalizeAppearance(null).font,'anthropic-ui');
});

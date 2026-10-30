import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {speedTiers,foodProjection} from '../public/prism/calculators.js';
import {gcd,jobHaste} from '../public/prism/combat-rules.js';
import {Catalog,recommend} from '../public/prism/core.js';
import {sharedJobGroup,normalizeSharedJobs,combatSharedAllowed} from '../public/prism/shared-gear.js';
import {defaultProfession} from '../public/prism/profession-ui.js';
const manifest=JSON.parse(fs.readFileSync('public/prism/data/manifest.json'));
const common=JSON.parse(gunzipSync(fs.readFileSync('public/prism/data/'+manifest.common.file)));
const catalog=job=>new Catalog({...common,items:JSON.parse(gunzipSync(fs.readFileSync('public/prism/data/'+manifest.chunks[manifest.jobs[job]].file)))});

test('speed calculator reports first exact thresholds for every sustained-haste class and sync tier',()=>{
 for(const job of ['WHM','BLM','MNK','PGL','SAM','NIN','VPR'])for(const lv of [50,60,70,80,90,100])for(const speed of [common.levels[lv].sub,1000,2500]){
  const level=common.levels[lv],haste=jobHaste(job,lv).percent,out=speedTiers({speed,level,haste});assert.equal(out.current,gcd(speed,level,haste));let last=out.current;
  for(const r of out.rows){assert.equal(r.points,r.speed-speed);assert.ok(r.gcd<last);assert.equal(gcd(r.speed,level,haste),r.gcd);assert.ok(gcd(r.speed-1,level,haste)>r.gcd);last=r.gcd;}
 }
 assert.throws(()=>speedTiers({speed:0,level:common.levels[100]}));assert.throws(()=>speedTiers({speed:500,level:common.levels[100],haste:100}));assert.throws(()=>speedTiers({speed:500,level:common.levels[100],limit:Infinity}));
});

test('standalone food calculations match the gear engine including NQ, CP, GP and cap floors',()=>{
 const c=catalog('CUL');let count=0;
 for(const f of [...c.foods.values()].filter(f=>Object.keys(f.stats).some(k=>['CMS','CRL','CP','GTH','PCP','GP','CRT','VIT'].includes(k))).slice(0,80))for(const quality of ['HQ','NQ']){
  if(quality==='NQ'&&!f.nq)continue;const job=Object.keys(f.stats).some(k=>['GTH','PCP','GP'].includes(k))?'FSH':Object.keys(f.stats).some(k=>['CMS','CRL','CP'].includes(k))?'CUL':'WHM',cc=job==='CUL'?c:catalog(job),s=cc.scenario({job}),p=cc.preview(s,{},f.id,quality),rows=foodProjection(f,p.before_food,quality);for(const row of rows){assert.equal(row.gain,p.food_bonus[row.stat]);if(row.capAt){assert.equal(foodProjection(f,{...p.before_food,[row.stat]:row.capAt},quality).find(x=>x.stat===row.stat).gain,row.cap);assert.ok(foodProjection(f,{...p.before_food,[row.stat]:row.capAt-1},quality).find(x=>x.stat===row.stat).gain<row.cap);}}count++;
 }
 assert.ok(count>80);assert.throws(()=>foodProjection({stats:{CP:50},statRates:{CP:10}},{CP:1.5}));assert.throws(()=>foodProjection({stats:{CP:50}},{CP:100},'NQ'));
});

test('shared armor excludes job-specific pieces while retaining weapons and persists in project files',async()=>{
 assert.deepEqual(sharedJobGroup('PLD'),['PLD','WAR','DRK','GNB']);assert.deepEqual(sharedJobGroup('BLU'),[]);assert.throws(()=>normalizeSharedJobs('PLD',['WHM']));
 assert.equal(combatSharedAllowed({jobs:['PLD']},'mainhand',['PLD','WAR']),true);assert.equal(combatSharedAllowed({jobs:['PLD']},'body',['PLD','WAR']),false);
 const c=catalog('PLD'),s=c.scenario({job:'PLD'}),sharedJobs=sharedJobGroup('PLD'),g=c.query(s,'body').find(x=>!x.jobs.includes('WAR'));
 assert.ok(g);await assert.rejects(recommend(c,s,{sharedJobs,fixedEntries:{body:{id:g.id,materias:[]}}}),/不适用/);
 const p=c.payload(s,{},null,[],{sharedJobs});assert.deepEqual(c.parse(p).prism.sharedJobs,sharedJobs);
});

test('default profession targets track level and cannot leak combat or future-level assumptions',()=>{
 assert.equal(defaultProfession('PLD',100),null);assert.deepEqual(defaultProfession('CUL',90).targets,{});assert.deepEqual(defaultProfession('CUL',100).targets,{CMS:5620,CRL:5080});assert.deepEqual(defaultProfession('FSH',90).targets,{GTH:3300});assert.deepEqual(defaultProfession('FSH',100).targets,{GTH:4570});assert.deepEqual(defaultProfession('MIN',100).targets,{PCP:5090});
});

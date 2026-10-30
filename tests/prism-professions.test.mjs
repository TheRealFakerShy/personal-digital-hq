import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Catalog,recommend} from '../public/prism/core.js';
import {craftJobs,gatherJobs,professionPresets,professionKeys,normalizeProfession,professionAssessment,professionScore,sharedGearAllowed} from '../public/prism/profession-models.js';
const manifest=JSON.parse(fs.readFileSync('public/prism/data/manifest.json'));
const common=JSON.parse(gunzipSync(fs.readFileSync('public/prism/data/'+manifest.common.file)));
const catalogs=new Map();
function catalog(job){const family=manifest.jobs[job];if(!catalogs.has(family))catalogs.set(family,new Catalog({...common,items:JSON.parse(gunzipSync(fs.readFileSync('public/prism/data/'+manifest.chunks[family].file)))}));return catalogs.get(family);}
test('profession presets respect class, level, hard catch lines and optional large-size thresholds',()=>{
 for(const job of [...craftJobs,...gatherJobs])for(const level of [30,50,60,70,80,90,100]){
  assert.ok(professionPresets(job,level).every(p=>p.level<=level&&(!p.jobs||p.jobs.includes(job))));
  for(const p of professionPresets(job,level))assert.ok(Object.keys(p.targets).every(k=>professionKeys(job).includes(k)));
 }
 assert.equal(professionPresets('CRP',90).length,0);
 assert.equal(professionPresets('FSH',90).find(p=>p.id==='fish-ew').targets.PCP,undefined);
 assert.equal(professionPresets('FSH',90).find(p=>p.id==='fish-ew').optional.PCP,2780);
 assert.ok(!professionPresets('MIN',100).some(p=>p.type==='catch'));
 assert.equal(professionPresets('WHM',100).length,0);
});
test('profession input rejects cross-role keys, invalid values and malformed sharing while keeping blank targets optional',()=>{
 for(const targets of [{CMS:-1},{CMS:1.5},{CMS:'2000'},{CMS:Infinity},{CMS:100001},{GTH:100}])assert.throws(()=>normalizeProfession('CRP',{targets}));
 assert.throws(()=>normalizeProfession('FSH',{sharedJobs:['CRP']}));
 assert.throws(()=>normalizeProfession('FSH',{sharedJobs:'MIN'}));
 assert.deepEqual(normalizeProfession('FSH',{targets:{GTH:0}}).targets,{});
 assert.equal(normalizeProfession('WAR',{targets:{anything:Infinity}}),null);
});
test('a one-point target deficit takes precedence over every profile and reports exact gaps',()=>{
 const config=normalizeProfession('CRP',{targets:{CMS:5620,CRL:5080,CP:649}}),met={CMS:5620,CRL:5080,CP:649};
 for(const stat of professionKeys('CRP')){const missing={CMS:99999,CRL:99999,CP:99999,[stat]:met[stat]-1};assert.ok(professionScore(met,config)>professionScore(missing,config));assert.equal(professionAssessment(missing,config).rows.find(r=>r.stat===stat).deficit,1);}
 const f=normalizeProfession('FSH',{targets:{GTH:4570},profile:'balanced'});
 assert.equal(professionAssessment({GTH:4570,PCP:0,GP:400},f).met,true);
 assert.ok(professionScore({GTH:4570,PCP:2000,GP:1000},f)>professionScore({GTH:4700,PCP:2000,GP:999},f));
});
test('shared armor excludes job-exclusive gear but keeps tools specific to the active job',()=>{
 const config=normalizeProfession('MIN',{sharedJobs:['BTN','FSH']});
 assert.equal(sharedGearAllowed({jobs:['MIN']},'head',config),false);
 assert.equal(sharedGearAllowed({jobs:['MIN','BTN','FSH']},'body',config),true);
 assert.equal(sharedGearAllowed({jobs:['MIN']},'mainhand',config),true);
 assert.equal(sharedGearAllowed({jobs:['MIN']},'offhand',config),true);
});
test('production and gathering gear calculations stay level-correct across all eleven professions',()=>{
 for(const job of [...craftJobs,...gatherJobs]){const c=catalog(job);for(const level of [70,80,90,100]){
  const s=c.scenario({job,character_level:level,effective_level:level}),entries={};
  for(const pos of c.positions(s)){const g=c.query(s,pos).find(g=>!g.customizable&&!g.special_bonus_code&&!g.bonusType&&!([15,16,18].includes(g.rawSlot)));if(g)entries[pos]={id:g.id,materias:[],quality:g.hq?'HQ':'NQ'};}
  const p=c.preview(s,entries);assert.equal(p.missing.length,0);assert.ok(Object.values(entries).every(x=>c.items.get(x.id).equipLevel<=level));
  assert.ok(professionKeys(job).every(k=>Number.isFinite(p.stats[k])&&p.stats[k]>=0));
 }}
});
test('profession settings survive project JSON roundtrip and are removed for combat jobs',()=>{
 const c=catalog('CRP'),s=c.scenario({job:'CRP'}),config=normalizeProfession('CRP',{profile:'control',targets:{CMS:5620,CRL:5080,CP:649},sharedJobs:['WVR','BSM']});
 const p=c.payload(s,{},null,[],{profession:config});assert.deepEqual(c.parse(JSON.parse(JSON.stringify(p))).prism.profession,config);
 const combat=new Catalog({...common,items:[]});assert.equal(combat.payload(combat.scenario({job:'WHM'}),{},null,[],{profession:config}).prism.profession,undefined);
});
test('bounded search applies targets and preserves exact deficits, including fixed gear and shared armor',async()=>{
 const full=catalog('MIN'),s=full.scenario({job:'MIN'}),chosen=new Map();
 for(const pos of full.positions(s))for(const g of full.query(s,pos).filter(g=>sharedGearAllowed(g,pos,normalizeProfession('MIN',{sharedJobs:['BTN','FSH']}))).slice(0,3))chosen.set(g.id,g);
 const c=new Catalog({...full.d,items:[...chosen.values()]}),options={food:false,overmeld:false,profession:{targets:{GTH:100000,PCP:100000,GP:100000},sharedJobs:['BTN','FSH']}};
 const r=await recommend(c,s,options);assert.equal(r.search.global_optimum_proven,false);
 for(const a of r.results){assert.equal(a.preview.missing.length,0);assert.equal(a.profession.met,false);for(const row of a.profession.rows)assert.equal(row.deficit,100000-a.preview.stats[row.stat]);for(const [pos,e]of Object.entries(a.entries))assert.ok(sharedGearAllowed(c.items.get(e.id),pos,r.search.profession));}
 const reachable=Object.fromEntries(professionKeys('MIN').map(k=>[k,r.results[0].preview.stats[k]-1]));
 const reached=await recommend(c,s,{...options,profession:{...options.profession,targets:reachable}});assert.equal(reached.results[0].profession.met,true);assert.ok(reached.results[0].profession.rows.every(x=>x.current>=x.target));
 const exclusive=full.query(s,'head').find(g=>!g.jobs.includes('FSH'));assert.ok(exclusive);
 await assert.rejects(()=>recommend(full,s,{...options,fixedEntries:{head:{id:exclusive.id,materias:[]}}}),/固定装备不适用/);
});

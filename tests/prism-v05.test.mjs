import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Catalog,recommend} from '../public/prism/core.js';
import {pinnedPositions,togglePin,speedTarget,speedDistance,foodGroup} from '../public/prism/planner-rules.js';
import {actionOptions} from '../public/prism/action-models.js';
import {potencyPreview} from '../public/prism/potency-preview.js';
import {enrichSources} from '../public/prism/acquisition.js';
const json=p=>JSON.parse(fs.readFileSync(p)),manifest=json('public/prism/data/manifest.json'),common=JSON.parse(gunzipSync(fs.readFileSync('public/prism/data/'+manifest.common.file)));
const catalog=job=>new Catalog({...common,items:JSON.parse(gunzipSync(fs.readFileSync('public/prism/data/'+manifest.chunks[manifest.jobs[job]].file)))});

test('pins migrate old manual choices and unpin without removing gear or provenance',()=>{
 const c=catalog('SAM'),s=c.scenario({job:'SAM'}),g=c.query(s,'mainhand','',750)[0],b={scenario:s,entries:{mainhand:{id:g.id,materias:[]}},prism:{manualPositions:['mainhand']}};
 assert.deepEqual(pinnedPositions(b),['mainhand']);const unpinned=togglePin(b,'mainhand');assert.deepEqual(pinnedPositions(unpinned),[]);assert.deepEqual(unpinned.entries,b.entries);assert.deepEqual(unpinned.prism.manualPositions,['mainhand']);
 const native=c.parse(c.payload(s,b.entries,null,[],unpinned.prism));assert.deepEqual(pinnedPositions(native),[]);assert.deepEqual(pinnedPositions(togglePin(native,'mainhand')),['mainhand']);
 assert.throws(()=>togglePin(b,'head'),/尚未装备/);
});
test('three speed input modes resolve exact integer tiers, haste and synced base stats',()=>{
 const level={...common.levels[100],level:100},target=speedTarget({mode:'active',value:2.14,job:'SAM',level});assert.equal(target.min,677);assert.equal(target.max,783);assert.equal(target.base,2.47);
 assert.equal(speedDistance(target,{SKS:783},'SKS'),0);assert.equal(speedDistance(target,{SKS:784},'SKS'),1);
 const base=speedTarget({mode:'base',value:2.5,job:'SAM',level});assert.equal(base.active,2.17);
 const stat=speedTarget({mode:'stat',value:420,job:'SAM',level});assert.equal(stat.min,420);assert.equal(stat.active,2.17);
 for(const value of [2.5,2.141,0,-1,Infinity])assert.throws(()=>speedTarget({mode:'active',value,job:'SAM',level}));
 assert.throws(()=>speedTarget({mode:'stat',value:419,job:'SAM',level}));assert.equal(speedTarget({value:'',job:'SAM',level}),null);
 const low=speedTarget({mode:'stat',value:common.levels[70].sub,job:'SAM',level:{...common.levels[70],level:70}});assert.equal(low.active,2.25);
});
test('explicit NQ food and pinned gear participate in a stat-targeted search',async()=>{
 const c=catalog('SAM'),s=c.applyDuty(c.scenario({job:'SAM'}),1020),weapon=c.query(s,'mainhand','',750).find(g=>g.level===740),entry={id:weapon.id,materias:[]};
 const result=await recommend(c,s,{maxIL:750,stage:'progression',foodId:49245,foodQuality:'NQ',fixedEntries:{mainhand:entry},speedTarget:{mode:'stat',value:420}});
 assert.ok(result.results.length);assert.equal(result.search.speedTarget.min,420);for(const row of result.results){assert.equal(row.food_id,49245);assert.equal(row.food_quality,'NQ');assert.equal(row.entries.mainhand.id,weapon.id);assert.ok(row.preview.food_bonus.DHT>0);}
});
test('skill models respect unlocks, potency traits, required buffs and guaranteed crits',()=>{
 const nin=catalog('NIN'),ns=nin.scenario({job:'NIN'}),ng=nin.query(ns,'mainhand','',750)[0],np=nin.preview(ns,{mainhand:{id:ng.id,materias:[]}}),hyosho=actionOptions({id:16492},'NIN',100);
 assert.equal(actionOptions({id:16492},'NIN',75),null);assert.equal(hyosho.potency,1300);assert.deepEqual(hyosho.damageMultipliers,[1.3]);
 const plain=potencyPreview(nin,ns,np,{potency:1300}),actual=potencyPreview(nin,ns,np,hyosho);assert.equal(actual.damage.base,Math.floor(plain.damage.base*1.3));
 assert.equal(actionOptions({id:7477},'SAM',65),null);assert.equal(actionOptions({id:7477},'SAM',92),null);assert.equal(actionOptions({id:36963},'SAM',92).potency,240);
 const sam=catalog('SAM'),ss=sam.scenario({job:'SAM'}),sg=sam.query(ss,'mainhand','',750)[0],sp=sam.preview(ss,{mainhand:{id:sg.id,materias:[]}}),midare=potencyPreview(sam,ss,sp,actionOptions({id:7487},'SAM',100));
 assert.equal(midare.damage.crit_rate,1);assert.equal(midare.damage.weights.normal,0);assert.equal(midare.damage.weights.direct,0);
 assert.deepEqual(actionOptions({id:3577},'BLM',70).damageMultipliers,[1.8,1.1]);assert.deepEqual(actionOptions({id:3577},'BLM',100).damageMultipliers,[1.8,1.27]);
 assert.equal(actionOptions({id:25859},'WHM',93),null);assert.equal(actionOptions({id:25859},'WHM',100).potency,350);
});
test('food categories are based on effects, including general-purpose food',()=>{
 assert.equal(foodGroup({stats:{CRT:1,VIT:1}}),'combat');assert.equal(foodGroup({stats:{CP:10}}),'craft');assert.equal(foodGroup({stats:{GP:10}}),'gather');assert.equal(foodGroup({stats:{VIT:10}}),'general');
 const c=catalog('CRP');assert.ok([...c.foods.values()].some(f=>foodGroup(f)==='craft'));assert.ok([...c.foods.values()].some(f=>foodGroup(f)==='gather'));
});
test('all current Savage coffers join to the correct full duty name and retain recipe materials',()=>{
 const supplement=JSON.parse(gunzipSync(fs.readFileSync('public/prism/acquisition/striking.json.gz')));
 for(const [coffer,duty]of [[43527,992],[43528,988],[43529,990],[43533,986],[46710,1026],[46711,1022],[46712,1024],[46716,1020],[49738,1075],[49739,1071],[49740,1073],[49744,1069]]){
  const row=Object.values(supplement.containers).flat().find(d=>d.container_id===coffer);assert.ok(row,'coffer '+coffer);assert.ok(row.duties.some(d=>d.duty_id===duty&&d.name===common.duties.find(x=>x.id===duty).name));
 }
 const c=catalog('SAM'),items=enrichSources(c.d.items,supplement),g=items.find(g=>g.sources.some(d=>d.kind==='craft'&&d.materials?.length));assert.ok(g);assert.ok(g.sources.find(d=>d.materials)?.materials.every(m=>m.id>0&&m.amount>0&&m.name));
 const raid=items.find(g=>g.id===49690);assert.ok(raid.sources.some(d=>d.container_id===49739));
});
test('all equipment job categories match the independently extracted pinned raw mapping',()=>{
 const {categories,itemCategories}=json('data/prism/job-categories.json');const seen=new Set();for(const info of Object.values(manifest.chunks))for(const g of JSON.parse(gunzipSync(fs.readFileSync('public/prism/data/'+info.file)))){if(seen.has(g.id))continue;seen.add(g.id);assert.deepEqual(g.jobs.slice().sort(),categories[itemCategories[g.id]].slice().sort(),'item '+g.id);}assert.equal(seen.size,26044);
});

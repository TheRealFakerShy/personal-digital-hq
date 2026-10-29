import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Catalog,recommend,objective} from '../public/prism/core.js';
import {actionOptions,actionVariants} from '../public/prism/action-models.js';
import {itemAllowed,relicFamily,relicFamilies} from '../public/prism/gear-model.js';
import {potencyPreview} from '../public/prism/potency-preview.js';
import {fromExternal,toAsvel,acceptExternal,toText} from '../public/prism/transfer.js';
const json=p=>JSON.parse(fs.readFileSync(p)),manifest=json('public/prism/data/manifest.json'),common=JSON.parse(gunzipSync(fs.readFileSync('public/prism/data/'+manifest.common.file)));
const catalogs=new Map();function catalog(job){const family=manifest.jobs[job];if(!catalogs.has(family))catalogs.set(family,new Catalog({...common,items:JSON.parse(gunzipSync(fs.readFileSync('public/prism/data/'+manifest.chunks[family].file)))}));return catalogs.get(family);}
const actions=job=>json('public/prism/actions/'+job+'.json').actions;
const action=(job,id)=>actions(job).find(a=>a.id===id);

test('independent direct-potency and condition fixtures cover all standard combat jobs',()=>{
 const fixtures={PLD:[9,220],WAR:[31,240],DRK:[3617,300],GNB:[16137,300],WHM:[25859,350],SCH:[25865,320],AST:[25871,270],SGE:[24312,380],MNK:[36945,260],DRG:[75,230],NIN:[16492,1300],SAM:[36966,1100],RPR:[24373,420],VPR:[34606,200],BRD:[16495,220],MCH:[16498,660],DNC:[15989,220],BLM:[3577,300],SMN:[3579,400],RDM:[37004,360],PCT:[34650,490]};
 for(const[job,[id,potency]]of Object.entries(fixtures))assert.equal(actionOptions(action(job,id),job,100)?.potency,potency,job);
 const mch=actionVariants(action('MCH',7412),'MCH',100);assert.equal(mch.find(x=>x.key==='condition-1').potency,320);assert.ok(mch.find(x=>x.key==='condition-1-reassemble').autoDirect);
 const ninja=actionOptions(action('NIN',16492),'NIN',100);assert.deepEqual(ninja.damageMultipliers,[1.3]);
 assert.equal(actionOptions(action('MCH',36982),'MCH',100).autoDirect,true);
 assert.equal(actionOptions(action('NIN',3566),'NIN',100).hits,3);
 assert.equal(actionOptions(action('MCH',2878),'MCH',100).potency,1440);
 assert.equal(actionOptions(action('SCH',7436),'SCH',100),null);
 assert.equal(actionOptions(action('MCH',36982),'MCH',99),null);
 assert.equal(actionOptions(action('MCH',7411),'MCH',90).potency,200);
 assert.equal(actionOptions(action('MCH',7411),'MCH',100).potency,220);
 assert.equal(actionOptions(action('PCT',34650),'PCT',90).potency,420);
 assert.equal(actionOptions(action('PCT',34650),'PCT',100).potency,490);
});

test('maximum-level direct potency matches all pinned action records and Ruin II respects its 82 trait',()=>{
 let checked=0;for(const file of fs.readdirSync('public/prism/actions')){const {job,actions:rows}=json('public/prism/actions/'+file);for(const a of rows){const model=actionOptions(a,job,100),line=a.description.replaceAll('**','').split('\n').find(x=>/攻击.*威力[：:]\d+/.test(x)),m=line?.match(/威力[：:](\d+)(?![～~\d])/);if(!model||!m)continue;assert.equal(model.potency,Number(m[1]),job+' '+a.id);checked++;}}
 assert.equal(checked,503);const ruin=action('SCH',17870);for(const level of [72,80])assert.equal(actionOptions(ruin,'SCH',level).potency,200);for(const level of [82,90,100])assert.equal(actionOptions(ruin,'SCH',level).potency,220);
});

test('guaranteed direct hits use the additive DH determination term; multihits sum independent strikes',()=>{
 const c=catalog('MCH'),s=c.scenario({job:'MCH'}),g=c.query(s,'mainhand','',795)[0],p=c.preview(s,{mainhand:{id:g.id,materias:[]}});
 const normal=potencyPreview(c,s,p,{potency:900}),forced=potencyPreview(c,s,p,actionOptions(action('MCH',36982),'MCH',100));
 assert.equal(forced.damage.weights.critical_direct,1);assert.equal(forced.damage.weights.normal,0);assert.ok(forced.damage.expected>normal.damage.expected);
 const rich={...p,stats:{...p.stats,DHT:p.stats.DHT+1000}};assert.ok(potencyPreview(c,s,rich,{potency:900,autoCrit:true,autoDirect:true}).damage.expected>forced.damage.expected);
 const wildfire=potencyPreview(c,s,p,actionOptions(action('MCH',2878),'MCH',100));assert.equal(wildfire.damage.weights.normal,1);
 const n=catalog('NIN'),ns=n.scenario({job:'NIN'}),ng=n.query(ns,'mainhand','',795)[0],np=n.preview(ns,{mainhand:{id:ng.id,materias:[]}}),multi=potencyPreview(n,ns,np,actionOptions(action('NIN',3566),'NIN',100)),single=potencyPreview(n,ns,np,{potency:180});
 assert.equal(multi.damage.expected,3*single.damage.expected);assert.equal(multi.damage.min,3*single.damage.min);assert.equal(multi.damage.per_hit.expected,single.damage.expected);
});

test('relic series filters cover every purple weapon and leave unrelated equipment available',()=>{
 const seen=new Set(),counts={};for(const family of Object.keys(manifest.chunks))for(const g of catalog(Object.keys(manifest.jobs).find(j=>manifest.jobs[j]===family)).d.items){if(seen.has(g.id))continue;seen.add(g.id);const f=relicFamily(g);if(!f)continue;counts[f]=(counts[f]??0)+1;assert.ok(itemAllowed(g));assert.equal(itemAllowed(g,{relicFamilies:[]}),false);assert.ok(itemAllowed(g,{relicFamilies:[f]}));assert.equal(itemAllowed(g,{relicFamilies:Object.keys(relicFamilies).filter(x=>x!==f)}),false);}
 assert.deepEqual(Object.keys(counts).sort(),Object.keys(relicFamilies).sort());const c=catalog('MCH'),s=c.scenario({job:'MCH'}),normal=c.query(s,'head','',795)[0];assert.ok(itemAllowed(normal,{relicFamilies:[]}));
});

test('fixed-recast jobs receive less artificial speed benefit than sustained casting jobs',()=>{
 const ratio=job=>{const c=catalog(job),s=c.scenario({job}),g=c.query(s,'mainhand','',795)[0],entries={mainhand:{id:g.id,materias:[]}},p=c.preview(s,entries),key=common.jobs[job].main==='INT'?'SPS':'SKS',slow={...p,stats:{...p.stats,[key]:420}},fast={...p,stats:{...p.stats,[key]:2420}};return objective(c,s,fast)/objective(c,s,slow);};
 assert.ok(ratio('MCH')<ratio('BLM'));assert.ok(ratio('NIN')<ratio('BLM'));assert.ok(ratio('SMN')<ratio('BLM'));
});

test('all 42 supported jobs generate legal, complete sets without baked-in BiS',async t=>{
 for(const[job,j]of Object.entries(common.jobs)){if(job==='BST')continue;await t.test(job,async()=>{const c=catalog(job),s=c.scenario({job,character_level:j.max_level,effective_level:j.max_level}),r=await recommend(c,s,{maxIL:795,relicFamilies:[]});assert.ok(r.results.length);assert.equal(r.results[0].profile,'overall');for(const row of r.results){assert.deepEqual(c.preview(s,row.entries,row.food_id).missing,[]);assert.ok(Number.isFinite(row.score)&&row.score>0);for(const entry of Object.values(row.entries)){assert.ok(c.items.get(entry.id).jobs.includes(job));assert.equal(relicFamily(c.items.get(entry.id)),null);}}for(let i=1;i<r.results.length;i++)assert.ok(r.results[i-1].score>=r.results[i].score);});}
});

test('every battle job remains legal under 70/80/90 level sync and materia suppression',()=>{
 for(const[job,j]of Object.entries(common.jobs).filter(([,j])=>j.role)){if(job==='BST')continue;const c=catalog(job);for(const level of [70,80,90]){if(j.max_level<level)continue;const s=c.scenario({job,character_level:j.max_level,effective_level:level}),set={};for(const pos of c.positions(s)){if(pos==='offhand'&&c.items.get(set.mainhand?.id)?.slot===13)continue;const g=c.query(s,pos,'',795).find(g=>!g.unique&&!g.customizable&&![15,16,18].includes(g.rawSlot));if(g)set[pos]={id:g.id,materias:[]};}const p=c.preview(s,set);assert.ok(Object.values(p.stats).every(Number.isFinite),job+' '+level);assert.ok(Object.values(p.items).every(x=>!x.materia_suppressed||!x.melds.length));}}
});

test('path-form Asvel links and saved action conditions survive transfer without losing damage flags',async()=>{
 const c=catalog('MCH'),s=c.scenario({job:'MCH'}),g=c.query(s,'mainhand','',795)[0],p=c.payload(s,{mainhand:{id:g.id,materias:[]}},null,[],{analysis:{potency:900,actionId:36982,actionVariant:'base'}}),url=toAsvel(c,p),path=url.replace('/?', '/'),decoded=acceptExternal(c,await fromExternal(path,common));assert.equal(decoded.scenario.job,'MCH');assert.deepEqual(decoded.entries,p.entries);
 assert.equal(c.parse(p).prism.analysis.actionVariant,'base');c.actionRows=actions('MCH');const text=toText(c,p),expected=potencyPreview(c,s,c.preview(s,p.entries),actionOptions(action('MCH',36982),'MCH',100));assert.ok(text.includes(expected.damage.expected.toFixed(1)));
});

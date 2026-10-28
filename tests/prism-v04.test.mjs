import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {Catalog,recommend} from '../public/prism/core.js';
import {allowedGrades,jobHaste,gcd,encounterProfile,stageAllows} from '../public/prism/combat-rules.js';
import {wikiItem} from '../public/prism/gear-model.js';
import {sourcesHTML} from '../public/prism/presentation.js';
import {toText,toXivgear,toAsvel,fromExternal} from '../public/prism/transfer.js';
import {translate} from '../public/prism/locale.js';
import {materiaIcons} from '../public/prism/materia-icons.js';
const manifest=JSON.parse(fs.readFileSync('public/prism/data/manifest.json'));
const common=JSON.parse(gunzipSync(fs.readFileSync('public/prism/data/'+manifest.common.file)));
const catalog=job=>new Catalog({...common,items:JSON.parse(gunzipSync(fs.readFileSync('public/prism/data/'+manifest.chunks[manifest.jobs[job]].file)))});

test('haste uses level-specific traits and floors before applying haste',()=>{
 assert.equal(jobHaste('SAM',17).percent,0);assert.equal(jobHaste('SAM',77).percent,10);assert.equal(jobHaste('SAM',78).percent,13);
 assert.equal(jobHaste('NIN',44).percent,0);assert.equal(jobHaste('NIN',45).percent,15);assert.equal(jobHaste('VPR',20).percent,15);
 assert.deepEqual([1,20,40,76].map(l=>jobHaste('MNK',l).percent),[5,10,15,20]);
 assert.equal(jobHaste('BLM',100).percent,0);assert.equal(jobHaste('WHM',100).percent,0);assert.equal(jobHaste('AST',100).percent,0);
 assert.equal(gcd(420,common.levels[100],13),2.17);assert.equal(gcd(536,common.levels[100],13),2.16);
 assert.notEqual(Math.floor(gcd(536,common.levels[100])*87)/100,gcd(536,common.levels[100],13));
});
test('every grade respects item level and actual overmeld index, including old expansions',()=>{
 const c=catalog('SAM'),s=c.scenario({job:'SAM'});
 for(const il of [70,160,290,420,560,690,770]){const g=c.d.items.find(g=>g.level>=il&&g.jobs.includes('SAM')&&g.materiaAdvanced&&g.materiaSlot===2);if(!g)continue;
 for(let i=0;i<5;i++){const legal=allowedGrades(g,i);assert.ok(legal.length);for(const grade of legal){const mm=Array.from({length:i+1},()=>null);mm[i]=['CRT',grade];assert.ok(c.entry({id:g.id,materias:mm},s));}if(i>2)assert.ok(!legal.some(gr=>[6,8,10,12].includes(gr)));}}
});
test('raw NQ food values apply independently of HQ, party bonus and sync',()=>{
 const c=catalog('SAM'),s=c.scenario({job:'SAM',party_bonus:5}),g=c.d.items.find(g=>g.level===740&&g.slot===13&&g.jobs.includes('SAM')),entries={mainhand:{id:g.id,materias:[]}};
 const nq=c.preview(s,entries,49245,'NQ'),hq=c.preview(s,entries,49245,'HQ'),f=c.foods.get(49245);
 assert.equal(f.nq.stats.DHT,120);assert.equal(f.nq.statRates.DHT,8);
 assert.equal(nq.food_bonus.DHT,Math.min(120,Math.floor(nq.before_food.DHT*.08)));assert.ok(hq.food_bonus.DHT>=nq.food_bonus.DHT);
 assert.equal(nq.stats.VIT,Math.floor(nq.before_food.VIT*1.05)+nq.food_bonus.VIT);
 assert.throws(()=>c.preview(s,entries,49245,'bad'));
});
test('NQ and manual provenance survive native import, snapshots and text without silent external conversion',async()=>{
 const c=catalog('SAM'),s=c.scenario({job:'SAM'}),g=c.d.items.find(g=>g.level===740&&g.jobs.includes('SAM')&&g.slot===13),entries={mainhand:{id:g.id,materias:[]}};
 const p=c.payload(s,entries,49245,[],{manualPositions:['mainhand']},'NQ');assert.deepEqual(c.parse(p),p);assert.deepEqual(c.parse(await fromExternal(toText(c,p),c.d)),p);assert.match(toText(c,p),/NQ/);
 assert.throws(()=>toAsvel(c,p),/NQ/);assert.throws(()=>toXivgear(c,p),/NQ/);
 const snapshot={scenario:s,entries,food_id:49245,food_quality:'NQ'};assert.equal(c.payload(s,entries,null,[snapshot]).snapshots[0].food_quality,'NQ');
});
test('encounter stages constrain Savage rewards and exclude target Ultimate rewards during progression',()=>{
 const c=catalog('SAM'),d=c.duties.get(1020),profile=encounterProfile(d);assert.equal(profile.entry,740);assert.equal(profile.bis,765);
 const raid=c.d.items.find(g=>g.level===760&&g.jobs.includes('SAM'));assert.equal(stageAllows(raid,d,'progression'),false);assert.equal(stageAllows(raid,d,'bis'),true);
 const u=c.duties.get(1006),synthetic={level:735,sources:[{kind:'duty',duty_id:1006}]};assert.equal(stageAllows(synthetic,u,'progression'),false);assert.equal(stageAllows(synthetic,u,'bis'),true);
 assert.equal(encounterProfile(c.duties.get(1075)).patch,'7.4');assert.equal(encounterProfile(c.duties.get(908)).type,'ultimate');
});
test('progression search pentamelds legally, keeps chosen gear and offers distinct complete candidates',async()=>{
 const c=catalog('SAM'),s=c.applyDuty(c.scenario({job:'SAM'}),1020),g=c.d.items.find(g=>g.level===740&&g.hq&&g.jobs.includes('SAM')&&g.slot===4),fixed={body:{id:g.id,quality:'HQ',materias:[['CRT',12]]}};
 const r=await recommend(c,s,{stage:'progression',maxIL:740,overmeld:true,fixedEntries:fixed});assert.ok(r.results.length>=3);assert.equal(r.results[0].profile,'overall');
 for(const result of r.results){assert.deepEqual(result.entries.body,fixed.body);const p=c.preview(s,result.entries);assert.equal(p.missing.length,0);assert.ok(p.average_ilvl>=730);assert.ok(Object.values(result.entries).every(x=>stageAllows(c.items.get(x.id),c.duties.get(1020),'progression')));assert.ok(Object.values(result.entries).some(x=>x.materias.length===5));}
 const manual=await recommend(c,s,{stage:'bis',maxIL:740,fixedEntries:r.results[0].entries,foodId:49245,foodQuality:'NQ'});assert.deepEqual(manual.results[0].entries,r.results[0].entries);assert.equal(manual.results[0].food_quality,'NQ');assert.deepEqual(manual.results[0].preview.stats,c.preview(s,r.results[0].entries,49245,'NQ').stats);
});
test('Wiki URLs use verified names, quest namespaces and escaped acquisition links',()=>{
 assert.equal(decodeURIComponent(wikiItem(49240,'焦糖爆米花')),'https://ff14.huijiwiki.com/wiki/物品:焦糖爆米花');assert.match(wikiItem(49240),/Data:Item\/49240.json$/);
 const html=sourcesHTML({id:1,name:'A&B',sources:[{kind:'quest',name:'任务名',level:1,costs:[{id:2,name:'C&D',amount:1}]}]},common,20);
 assert.ok(html.includes(encodeURIComponent('任务:任务名')));assert.ok(html.includes(encodeURIComponent('物品:C&D')));assert.ok(!html.includes('/wiki/Item:'));
});
test('English localization preserves CN proper names while translating stats and legal grades',()=>{
 assert.equal(translate('综合推荐 · 默认'),'Overall recommendation · Default');assert.equal(translate('武士 · SAM'),'Samurai · SAM');assert.equal(translate('大型任务·零式'),'Raids · Savage');
 assert.equal(translate('Lv.100 朱诺：第一巡行 · 同步100/不限'),'Lv.100 朱诺：第一巡行 · Sync 100/No limit');assert.match(translate('i770 炖剑山芋（直击 10%（上限 151） / 耐力 10%（上限 297））'),/Vitality/);assert.equal(translate('12型'),'Grade 12');
});
test('food quality foreign keys and original icon IDs cover every catalog food and materia grade',()=>{
 const effectIds=JSON.parse(fs.readFileSync('data/prism/food-effect-ids.json','utf8')),c=catalog('SAM');
 for(const f of common.foods.filter(f=>f.slot===-1)){assert.ok(effectIds[f.id]?.effect);assert.equal(effectIds[f.id].hq,true);assert.ok(c.foods.get(f.id).nq);}
 const names=JSON.parse(gunzipSync(fs.readFileSync('public/prism/locales/en-common.json.gz')));
 for(const icons of Object.values(materiaIcons)){assert.equal(icons.length,12);assert.ok(icons.every(x=>Number.isInteger(x)&&x>0));}
 assert.equal(names['焦糖爆米花'],'Caramel Popcorn');assert.equal(names['武略魔晶石拾贰型'],'Savage Aim Materia XII');
 const gear=JSON.parse(gunzipSync(fs.readFileSync('public/prism/locales/en-striking.json.gz')));assert.equal(gear['仪仗强袭护臂'],'Ceremonial Armguards of Striking');
});

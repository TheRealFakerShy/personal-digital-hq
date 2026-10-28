import fs from 'node:fs/promises';
import {gunzipSync,gzipSync} from 'node:zlib';
import {parseCSV} from './prism-csv.mjs';
import {describeSource} from '../public/prism/gear-model.js';
const source='https://raw.githubusercontent.com/fae-industries/xiv-data/76c520ea90f9a91122ee38e84a8ff1fe7e8c37d2/exd/';
async function sheet(lang,name){let raw;const file=`${lang}/${name}.csv`;try{raw=await fs.readFile('review/raw/'+file.replace('/','-'),'utf8');if(!raw)throw Error('empty');}catch{const r=await fetch(source+file);if(!r.ok)throw Error(file+': '+r.status);raw=await r.text();}return parseCSV(raw);}
const pairs=new Map();for(const name of ['Item','ENpcResident','PlaceName','Quest','ContentFinderCondition']){const [cn,en]=await Promise.all([sheet('chs',name),sheet('en',name)]),byId=new Map(en.map(x=>[x['#'],x]));for(const x of cn){const y=byId.get(x['#']),a=x.Name||x.Singular,b=y?.Name||y?.Singular;if(a&&b)pairs.set(a,b);}}
const items=new Map((await sheet('chs','Item')).map(x=>[+x['#'],x]));
const manifest=JSON.parse(await fs.readFile('public/prism/data/manifest.json'));
const common=JSON.parse(gunzipSync(await fs.readFile('public/prism/data/'+manifest.common.file)));
const recipes=new Map((await sheet('chs','Recipe')).map(x=>[String(x['#']),x]));
const acquisition={recipes:{},containers:{},items:{},source:{game:source,coffers:'https://github.com/Critical-Impact/LuminaSupplemental/tree/bd265c2b39868387937ae5b0c038593af997e0f9'}};
const rawDuties=new Map((await sheet('chs','ContentFinderCondition')).map(x=>[+x['#'],x]));
const chestRows=new Map(parseCSV(await fs.readFile('review/raw/DungeonChest.csv','utf8')).map(x=>[+x.RowId,x]));
const itemDuties=new Map();for(const row of parseCSV(await fs.readFile('review/raw/DungeonChestItem.csv','utf8'))){const chest=chestRows.get(+row.ChestId),id=+chest?.ContentFinderConditionId,d=rawDuties.get(id),known=common.duties.find(d=>d.id===id);if(!d?.Name||!known)continue;const list=itemDuties.get(+row.ItemId)??[];if(!list.some(x=>x.duty_id===id))list.push({kind:'duty',name:d.Name,duty_id:id,level:known.entry_level,content_type:known.kind});itemDuties.set(+row.ItemId,list);}
// Supplement entries are community-maintained associations, not client loot tables.
try{const extra=parseCSV(await fs.readFile('review/raw/ItemSupplement.csv','utf8'));for(const x of extra){if(![3,7].includes(+x.ItemSupplementSource))continue;const gear=+x.ItemId,id=+x.SourceItemId,item=items.get(id);if(!gear||!id||!item?.Name)continue;const list=acquisition.containers[gear]??=[];if(!list.some(x=>x.container_id===id))list.push({kind:'container',name:item.Name,container_id:id,icon:+item.Icon,provenance:'LuminaSupplemental',duties:itemDuties.get(id)??[]});}}catch(e){if(e.code!=='ENOENT')throw e;}
const jobs={CRP:'Carpenter',BSM:'Blacksmith',ARM:'Armorer',GSM:'Goldsmith',LTW:'Leatherworker',WVR:'Weaver',ALC:'Alchemist',CUL:'Culinarian'};
function englishName(name,map){const en=pairs.get(name);if(en){map[name]=en;return en;}return name??'';}
function englishSource(d,map){const name=englishName(d.name,map),kind=common.ui.duties[d.duty_id??d.id]??'';
 const type=/零式/.test(kind)?'Raid · Savage':/普通/.test(kind)?'Raid · Normal':/团队/.test(kind)?'Alliance raid':d.content_type===28?'Ultimate':/绝境/.test(kind)?'Ultimate':/讨伐/.test(kind)?'Trial':/迷宫/.test(kind)?'Dungeon':'Duty';
 if(d.kind==='duty')return `${d.level?'Lv.'+d.level+' ':''}${type} · ${name}${d.via?' · '+englishName(d.via,map):''}${d.chest?' · Treasure coffer '+d.chest:''}`;
 if(d.kind==='craft')return `${jobs[d.job]??d.job} · Lv.${d.level}${d.stars?' ★'+d.stars:''} recipe`;
 if(d.kind==='container')return 'Equipment coffer: '+name+(d.duties?.length?' | '+d.duties.map(x=>englishSource({...x,kind:'duty'},map)).join(' / '):'');
 if(d.kind==='venture')return 'Retainer venture: '+name+(d.random?' (random reward)':'');
 if(d.kind==='fate')return 'FATE · '+name+(d.level?' · Lv.'+d.level:'')+(d.map?' · '+englishName(d.map,map):'');
 const npcs=d.npcs??[{name:d.npc_name,map:d.map,x:d.x,y:d.y}],npc=npcs.filter(n=>n.name).map(n=>englishName(n.name,map)+' · '+englishName(n.map,map)+(n.x!=null?' X:'+n.x+' Y:'+n.y:'')).join(' / '),costs=(d.costs??[]).map(v=>englishName(v.name,map)+' ×'+v.amount).join(' + ');
 if(d.kind==='quest')return `Lv.${d.level} quest: ${name} · ${d.method==='quest_reward'?'Quest reward':d.method==='quest_exchange'?'Quest exchange':'Quest step'}${npc?' | Starts at: '+npc:''}${costs?' | '+costs:''}`;
 return (d.kind==='vendor'?'Purchase':'Exchange')+(d.quality?' · '+d.quality:'')+': '+(npc||name)+(costs?' | '+costs:'');
}
const fallback={'古武':'Zodiac weapons','魂武':'Anima weapons','优雷卡':'Eureka weapons','义军武器':'Resistance weapons','曼德维尔武器':'Manderville weapons','幻境武器':'Phantom weapons','金币购买':'Purchased with gil','生产制作':'Crafting','军票':'Grand Company seals','天钢工具':'Skysteel tools','天书奇谈':'Wondrous Tails','职业校服':'Job artifact gear','职业任务':'Job quests','运营活动':'Seasonal event'};
let sourceStrings=0;for(const [family,info]of Object.entries(manifest.chunks)){const rows=JSON.parse(gunzipSync(await fs.readFile('public/prism/data/'+info.file))),file='public/prism/locales/en-'+family+'.json.gz',map=JSON.parse(gunzipSync(await fs.readFile(file)));for(const g of rows){for(const d of [...g.sources??[],...acquisition.containers[g.id]??[]]){map[describeSource(d,common)]=englishSource(d,map);sourceStrings++;if(d.kind==='craft'&&d.recipe_id){const recipe=recipes.get(d.recipe_id);if(recipe)acquisition.recipes[d.recipe_id]={yield:+recipe.AmountResult,materials:Array.from({length:8},(_,i)=>({id:+recipe[`Ingredient[${i}]`],amount:+recipe[`AmountIngredient[${i}]`]})).filter(x=>x.id&&x.amount).map(x=>({...x,name:items.get(x.id)?.Name??'',icon:+items.get(x.id)?.Icon}))};}for(const c of [...d.costs??[],...(acquisition.recipes[d.recipe_id]?.materials??[])])englishName(c.name,map);}
 if(g.source)map[g.source]=fallback[g.source]??(/零式/.test(g.source)?'Savage raid':/歼|讨伐|绝境/.test(g.source)?'Trial rewards':/迷宫/.test(g.source)?'Dungeon rewards':/点数/.test(g.source)?'Tomestone gear':/生产/.test(g.source)?'Crafted equipment':/成就/.test(g.source)?'Achievement rewards':/狼|PvP/.test(g.source)?'PvP rewards':'Acquisition details');}
 await fs.writeFile(file,gzipSync(JSON.stringify(map)));}
const referenced=new Set([...Object.values(acquisition.containers).flat().map(x=>x.container_id),...Object.values(acquisition.recipes).flatMap(r=>r.materials.map(x=>x.id))]);
for(const id of referenced){const item=items.get(id);if(item)acquisition.items[id]={id,name:item.Name,icon:+item.Icon,sources:itemDuties.get(id)??[]};}
const shared=JSON.parse(gunzipSync(await fs.readFile('public/prism/locales/en-common.json.gz')));
for(const item of Object.values(acquisition.items)){englishName(item.name,shared);for(const d of item.sources)shared[describeSource(d,common)]=englishSource(d,shared);}
await fs.writeFile('public/prism/locales/en-common.json.gz',gzipSync(JSON.stringify(shared)));
await fs.mkdir('public/prism/acquisition',{recursive:true});
for(const [family,info]of Object.entries(manifest.chunks)){const rows=JSON.parse(gunzipSync(await fs.readFile('public/prism/data/'+info.file))),local={recipes:{},containers:{},items:{},source:acquisition.source};
 const ids=new Set();for(const g of rows){if(acquisition.containers[g.id]){local.containers[g.id]=acquisition.containers[g.id];for(const d of local.containers[g.id])ids.add(d.container_id);}for(const d of g.sources??[]){for(const c of d.costs??[])ids.add(c.id);if(acquisition.recipes[d.recipe_id]){local.recipes[d.recipe_id]=acquisition.recipes[d.recipe_id];for(const c of local.recipes[d.recipe_id].materials)ids.add(c.id);}}}
 for(const id of ids)if(acquisition.items[id])local.items[id]=acquisition.items[id];await fs.writeFile('public/prism/acquisition/'+family+'.json.gz',gzipSync(JSON.stringify(local)));}
console.log({recipes:Object.keys(acquisition.recipes).length,cofferItems:Object.keys(acquisition.containers).length,sourceStrings});

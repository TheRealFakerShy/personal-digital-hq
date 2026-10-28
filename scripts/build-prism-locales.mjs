import fs from 'node:fs/promises';
import {gunzipSync,gzipSync} from 'node:zlib';
import {parseCSV} from './prism-csv.mjs';
const source='https://raw.githubusercontent.com/fae-industries/xiv-data/76c520ea90f9a91122ee38e84a8ff1fe7e8c37d2/exd/';
const files=['chs/Item.csv','en/Item.csv','en/ContentFinderCondition.csv','chs/ItemAction.csv'];
const raw=Object.fromEntries(await Promise.all(files.map(async file=>{let text;try{text=await fs.readFile('review/raw/'+file.replace('/','-'),'utf8');}catch{const r=await fetch(source+file);if(!r.ok)throw Error(file+': '+r.status);text=await r.text();}return [file,parseCSV(text)];})));
const byId=rows=>new Map(rows.map(r=>[Number(r['#']),r]));
const cn=byId(raw['chs/Item.csv']),en=byId(raw['en/Item.csv']),duties=byId(raw['en/ContentFinderCondition.csv']),actions=byId(raw['chs/ItemAction.csv']);
const manifest=JSON.parse(await fs.readFile('public/prism/data/manifest.json','utf8'));
const common=JSON.parse(gunzipSync(await fs.readFile('public/prism/data/'+manifest.common.file)));
const shared={},add=(map,id)=>{const a=cn.get(id)?.Name,b=en.get(id)?.Name;if(a&&b&&a!==b)map[a]=b;};
for(const f of common.foods)add(shared,f.id);
const materia=JSON.parse(await fs.readFile('public/prism/materia-ids.json','utf8'));
for(const ids of Object.values(materia))for(const id of ids)add(shared,id);
for(const d of common.duties){const name=duties.get(d.id)?.Name;if(name)shared[d.name]=name;}
await fs.mkdir('public/prism/locales',{recursive:true});
for(const [family,info]of Object.entries(manifest.chunks)){const map={},items=JSON.parse(gunzipSync(await fs.readFile('public/prism/data/'+info.file)));for(const g of items){add(map,g.id);for(const source of g.sources??[]){if(source.container_id)add(shared,source.container_id);for(const cost of source.costs??[])add(shared,cost.id);}}await fs.writeFile('public/prism/locales/en-'+family+'.json.gz',gzipSync(JSON.stringify(map)));}
await fs.writeFile('public/prism/locales/en-common.json.gz',gzipSync(JSON.stringify(shared)));
const effects=Object.fromEntries(common.foods.filter(f=>f.slot===-1).map(f=>{const g=cn.get(f.id),action=actions.get(Number(g.ItemAction));return [f.id,{effect:Number(action['Data[1]']),hq:g.CanBeHq==='True',icon:Number(g.Icon)}];}));
await fs.writeFile('data/prism/food-effect-ids.json',JSON.stringify(effects,null,2)+'\n');
await fs.writeFile('public/prism/materia-icons.js','// Icons from the pinned CN 7.57 Item sheet.\nexport const materiaIcons='+JSON.stringify(Object.fromEntries(Object.entries(materia).map(([k,ids])=>[k,ids.map(id=>Number(cn.get(id)?.Icon)||0)])))+';\n');
console.log('Built pinned English names, food effect joins and materia icon IDs.');

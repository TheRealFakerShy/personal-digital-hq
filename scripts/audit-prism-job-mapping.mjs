import fs from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {parseCSV} from './prism-csv.mjs';
const source='https://raw.githubusercontent.com/fae-industries/xiv-data/76c520ea90f9a91122ee38e84a8ff1fe7e8c37d2/exd/chs/';
async function sheet(name){let raw;try{raw=await fs.readFile('review/raw/chs-'+name+'.csv','utf8');}catch{const r=await fetch(source+name+'.csv');if(!r.ok)throw Error(name+': '+r.status);raw=await r.text();}return parseCSV(raw);}
const manifest=JSON.parse(await fs.readFile('public/prism/data/manifest.json')),jobs=Object.keys(manifest.jobs),categories=Object.fromEntries((await sheet('ClassJobCategory')).map(r=>[r['#'],jobs.filter(j=>r[j]==='True')])),items=new Map((await sheet('Item')).map(r=>[+r['#'],r])),itemCategories={},seen=new Set(),errors=[];
for(const info of Object.values(manifest.chunks))for(const g of JSON.parse(gunzipSync(await fs.readFile('public/prism/data/'+info.file)))){if(seen.has(g.id))continue;seen.add(g.id);const category=+items.get(g.id).ClassJobCategory;itemCategories[g.id]=category;if(g.jobs.slice().sort().join()!==categories[category].slice().sort().join())errors.push(g.id);}
if(errors.length)throw Error('Item job mismatches: '+errors.join(','));
await fs.writeFile('data/prism/job-categories.json',JSON.stringify({source:source+'ClassJobCategory.csv',itemSource:source+'Item.csv',categories,itemCategories}));
console.log('Verified '+seen.size+' equipment items against raw ClassJobCategory flags; no mismatches.');

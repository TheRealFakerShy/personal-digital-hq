import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
const manifest=JSON.parse(fs.readFileSync('public/prism/data/manifest.json'));
const data=JSON.parse(gunzipSync(fs.readFileSync('public/prism/data/'+manifest.common.file)));
const effectIds=JSON.parse(fs.readFileSync('data/prism/food-effect-ids.json','utf8'));
const [header,...lines]=fs.readFileSync('data/prism/ItemFood.csv','utf8').trim().split(/\r?\n/);
const keys=header.split(','),params={1:'STR',2:'DEX',3:'VIT',4:'INT',5:'MND',6:'PIE',10:'GP',11:'CP',19:'TEN',22:'DHT',27:'CRT',44:'DET',45:'SKS',46:'SPS',70:'CMS',71:'CRL',72:'GTH',73:'PCP'};
const canonical=o=>JSON.stringify(Object.entries(o).sort(([a],[b])=>a.localeCompare(b)));
const rows=lines.map(line=>Object.fromEntries(line.split(',').map((v,i)=>[keys[i],v]))).map(r=>{const HQ={stats:{},statRates:{}},NQ={stats:{},statRates:{}};for(let i=0;i<3;i++){const k=params[r[`BaseParam[${i}]`]];if(!k)continue;for(const [q,out]of [['HQ',HQ],['',NQ]]){const relative=r[`IsRelative[${i}]`]==='True',value=Number(r[`Value${q}[${i}]`]);if(!value)continue;out.stats[k]=relative?Number(r[`Max${q}[${i}]`]):value;if(relative)out.statRates[k]=value;}}return {id:Number(r['#']),HQ,NQ};});
const out={},hqCorrections={},unmatched=[];
for(const f of data.foods.filter(f=>f.slot===-1)){const effect=effectIds[f.id],row=rows.find(r=>r.id===effect?.effect);if(!row){unmatched.push(f.id);continue;}out[f.id]={...row.NQ,effects:[row.id]};if(canonical(row.HQ.stats)!==canonical(f.stats)||canonical(row.HQ.statRates)!==canonical(f.statRates))hqCorrections[f.id]=row.HQ;}
fs.writeFileSync('public/prism/food-qualities.js','// CN 7.57: Item.ItemAction -> ItemAction.Data[1] -> ItemFood.\nexport const foodNQ='+JSON.stringify(out)+';\nexport const foodHQCorrections='+JSON.stringify(hqCorrections)+';\n');
console.log(JSON.stringify({matched:Object.keys(out).length,unmatched,hqCorrections}));

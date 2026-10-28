import fs from 'node:fs/promises';
import {parseCSV} from './prism-csv.mjs';
const source='https://raw.githubusercontent.com/fae-industries/xiv-data/76c520ea90f9a91122ee38e84a8ff1fe7e8c37d2/exd/';
async function sheet(language,name){const file=`${language}/${name}.csv`;let raw;try{raw=await fs.readFile('review/raw/'+file.replace('/','-'),'utf8');}catch{const r=await fetch(source+file);if(!r.ok)throw Error(file+': '+r.status);raw=await r.text();}return new Map(parseCSV(raw).map(x=>[+x['#'],x]));}
const [cn,en,ct,et,categories]=await Promise.all([sheet('chs','Action'),sheet('en','Action'),sheet('chs','ActionTransient'),sheet('en','ActionTransient'),sheet('chs','ClassJobCategory')]);
const manifest=JSON.parse(await fs.readFile('public/prism/data/manifest.json'));
await fs.mkdir('public/prism/actions',{recursive:true});
let total=0;for(const job of Object.keys(manifest.jobs)){
 if(['CRP','BSM','ARM','GSM','LTW','WVR','ALC','CUL','MIN','BTN','FSH'].includes(job))continue;
 const actions=[...cn].filter(([id,a])=>a.IsPvP==='False'&&a.Name&&+a.ClassJob>=0&&+a.ClassJobCategory!==1&&+a.ClassJobLevel>0&&+a.ClassJobLevel<=100&&[2,3,4].includes(+a.ActionCategory)&&categories.get(+a.ClassJobCategory)?.[job]==='True'&&a.CanTargetHostile==='True'&&ct.get(id)?.Description).map(([id,a])=>({id,name:a.Name,en:en.get(id)?.Name??a.Name,level:+a.ClassJobLevel,icon:+a.Icon,category:+a.ActionCategory,cast:+a.Cast100ms/10,recast:+a.Recast100ms/10,description:ct.get(id).Description,description_en:et.get(id)?.Description??'',gcd:+a.CooldownGroup===58,combo:+a.ActionCombo})).sort((a,b)=>a.level-b.level||a.id-b.id);
 await fs.writeFile('public/prism/actions/'+job+'.json',JSON.stringify({source:source+'chs/Action.csv',patch:'7.57',job,actions}));total+=actions.length;
}
console.log('Generated '+total+' job action records from pinned bilingual sheets.');

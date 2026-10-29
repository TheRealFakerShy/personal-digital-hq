// Usage: node scripts/build-prism-action-traits.mjs Trait.csv TraitTransient.csv
// Both inputs must be from fae-industries/xiv-data commit
// 76c520ea90f9a91122ee38e84a8ff1fe7e8c37d2, exd/chs/.
import fs from 'node:fs';
function csv(text){const rows=[];let row=[],cell='',quote=false;for(let i=0;i<text.length;i++){const c=text[i];if(c==='"'){if(quote&&text[i+1]==='"'){cell+='"';i++;}else quote=!quote;}else if(c===','&&!quote){row.push(cell);cell='';}else if(c==='\n'&&!quote){row.push(cell.replace(/\r$/,''));rows.push(row);row=[];cell='';}else cell+=c;}if(cell||row.length){row.push(cell);rows.push(row);}const header=rows.shift();return rows.map(r=>Object.fromEntries(header.map((h,i)=>[h,r[i]??''])));}
const [traitPath,descriptionPath]=process.argv.slice(2);if(!traitPath||!descriptionPath)throw Error('Provide pinned Trait.csv and TraitTransient.csv paths.');
const traits=new Map(csv(fs.readFileSync(traitPath,'utf8')).map(t=>[t['#'],t])),out={};
const add=(job,name,level,value)=>{const rows=((out[job]??={})[name]??=[]);if(!rows.some(r=>r[0]===level&&r[1]===value))rows.push([level,value]);};
for(const d of csv(fs.readFileSync(descriptionPath,'utf8'))){const t=traits.get(d['#']);if(!t||!Number(t.Level)||!Number(t.ClassJob))continue;const text=d.Description.replaceAll('**','');for(const line of text.split('\n')){const m=line.trim().match(/^(.+?)的威力[：:](\d+)$/);if(m&&!/持续伤害|状态中|效果提高时/.test(m[1]))add(t.ClassJob,m[1],Number(t.Level),Number(m[2]));}for(const m of text.matchAll(/(?:并将|同时，|将|^)([^\s，、。]+?)的威力提高(?:到|至)(\d+)/gm))add(t.ClassJob,m[1],Number(t.Level),Number(m[2]));}
for(const names of Object.values(out))for(const rows of Object.values(names))rows.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
fs.writeFileSync('public/prism/action-traits.js','// CN 7.57 Trait / TraitTransient, pinned fae-industries/xiv-data 76c520ea90f9a91122ee38e84a8ff1fe7e8c37d2.\n// Explicit named direct-potency thresholds; conditional and DoT lines excluded.\nexport const actionTraits='+JSON.stringify(out)+';\n');

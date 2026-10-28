import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';

test('production Worker loads only needed chunks, reuses persistent cache and recovers corrupt cache',async()=>{
 const original={self:globalThis.self,fetch:globalThis.fetch,caches:globalThis.caches,postMessage:globalThis.postMessage};const saved=new Map();let requests=[],messages=[];
 globalThis.self=globalThis;globalThis.postMessage=x=>messages.push(x);
 globalThis.caches={open:async()=>({match:async url=>saved.get(url)?.clone(),put:async(url,r)=>saved.set(url,r.clone()),delete:async url=>saved.delete(url)}),delete:async()=>{saved.clear();return true;}};
 globalThis.fetch=async url=>{const u=new URL(url);assert.equal(u.protocol,'file:');requests.push(u.pathname);return new Response(fs.readFileSync(fileURLToPath(u)));};
 let seq=0;const call=async(method,args={})=>{messages=[];const id=++seq;await globalThis.onmessage({data:{id,method,args}});const last=messages.find(x=>x.id===id&&('value'in x||'error'in x));if(last?.error)throw Error(last.error);return last?.value;};
 try{
  await import('../public/prism/worker.js?test=cold');const cold=await call('load');assert.equal(requests.length,4);assert.ok(cold.timings.every(x=>x.source==='network'));assert.ok(requests.every(p=>!p.endsWith('/catalog.json.gz')));assert.equal(requests.filter(p=>p.includes('/acquisition/')).length,1);
  await call('ensure',{scenario:{job:'SCH'}});assert.equal(requests.length,4);
  await call('ensure',{scenario:{job:'BLM'}});assert.equal(requests.length,6);
  const source=fs.readFileSync('tests/fixtures/prism-parity.json','utf8'),p=JSON.parse(source).find(x=>x.project.scenario.job==='BLM').project;const preview=await call('preview',p);assert.ok(preview.items_info[p.entries.mainhand.id]);
  const transfer=await call('transfer',p);const native=await call('parse',transfer.project),asvel=await call('parse',transfer.asvel),xivgear=await call('parse',transfer.xivgear);for(const roundtrip of [native,xivgear])assert.deepEqual((await call('preview',roundtrip)).stats,preview.stats);assert.deepEqual((await call('preview',asvel)).stats,(await call('preview',{...p,scenario:{...p.scenario,clan:0,party_bonus:0}})).stats);await assert.rejects(()=>call('parse',null),/项目内容无效/);
  const english=await call('query',{scenario:{job:'BLM',character_level:100,effective_level:100},position:'mainhand',text:'Ceremonial',maxIL:9999});assert.ok(english.total>0);assert.ok(english.items.some(g=>g.name.includes('仪仗')));
  const nqProject={...p,food_id:49245,food_quality:'NQ'},nqPreview=await call('preview',nqProject),nqEstimate=await call('potency',{...nqProject,options:{potency:100}});assert.equal(nqPreview.food_bonus.DHT,Math.min(120,Math.floor(nqPreview.before_food.DHT*.08)));assert.ok(nqEstimate.damage.expected>0);assert.equal((await call('parse',await call('payload',nqProject))).food_quality,'NQ');
  requests=[];await import('../public/prism/worker.js?test=warm');const warm=await call('load');assert.equal(requests.length,2);assert.ok(warm.timings.every(x=>x.source==='cache'));
  for(const key of saved.keys())if(key.includes('/common-'))saved.set(key,new Response('corrupt'));
  requests=[];await import('../public/prism/worker.js?test=corrupt');const recovered=await call('load');assert.equal(requests.length,3);assert.ok(recovered.timings.some(x=>x.label==='公共规则'&&x.source==='network'));
  globalThis.caches={open:async()=>{throw Error('storage denied');}};requests=[];await import('../public/prism/worker.js?test=no-cache');const fallback=await call('load');assert.equal(requests.length,4);assert.ok(fallback.timings.every(x=>x.source==='network'));
 }finally{for(const[k,v]of Object.entries(original)){if(v===undefined)delete globalThis[k];else globalThis[k]=v;}delete globalThis.onmessage;}
});

test('browser entry and module graph use JavaScript-compatible static extensions',()=>{assert.ok(fs.readFileSync('public/prism/index.html','utf8').match(/app\.js\?v=\d+\.\d+\.\d+/));const modules=['app.js','core.js','worker.js','workbench.js','transfer.js','materia-ids.js','vendor/share.js','vendor/base62.js','gear-model.js','relic-rules.js','relic-editor.js','presentation.js','potency-preview.js','combat-rules.js','food-qualities.js','locale.js','materia.js','materia-icons.js'];for(const name of modules){const code=fs.readFileSync('public/prism/'+name,'utf8');assert.ok(!code.includes('.mjs'),name);for(const match of code.matchAll(/(?:from\s*|new Worker\()\s*['"](\.\/[^'"]+)['"]/g)){assert.ok(fs.existsSync(fileURLToPath(new URL(match[1].split('?')[0],new URL('../public/prism/'+name,import.meta.url)))));}}});


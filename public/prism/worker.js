import {addPreviewJobs, getPrepCandidates, prepJobs, prepLevels, previewJob} from './evercold-prep-data.js?v=0.9.2';
import {statAnalysis} from './stat-analysis.js?v=0.9.2';
import {loadJSON} from './data-json.js?v=0.9.1';
import {enrichSources} from './acquisition.js?v=0.9.1';
import {actionOptions} from './action-models.js?v=0.9.1';
import {ruleFor,linkPairedEntries} from './relic-rules.js?v=0.9.1';
import {itemAllowed,relicFamily} from './gear-model.js?v=0.9.1';
import {potencyPreview} from './potency-preview.js?v=0.9.2';
import {Catalog,recommend} from './core.js?v=0.9.2';
import {fromExternal,acceptExternal,toAsvel,toXivgear,toText,toCsv} from './transfer.js?v=0.9.2';
let manifest,common;const loaded=new Map(),inflight=new Map();let currentProgress=()=>{};const timings=[];
const englishNames=new Map(),actionLists=new Map(),acquisitions=new Map();
async function actionList(job){if(!actionLists.has(job)){const r=await fetch(new URL('./actions/'+job+'.json?v=0.9.1',import.meta.url));if(!r.ok)throw Error('技能目录载入失败');actionLists.set(job,(await r.json()).actions);}return actionLists.get(job);}
async function namesFor(job){const family=previewJob(job)?.family??manifest.jobs[job];if(englishNames.has(family))return englishNames.get(family);try{const names=await loadJSON(new URL('./locales/en-'+family+'.json.gz?v=0.9.1',import.meta.url));englishNames.set(family,names);return names;}catch{return {};}}
const now=()=>performance.now();
async function cachedData(info,label,allowCache=true){
 const started=now(),url=new URL('./data/'+info.file,import.meta.url).href;let response,source='network',cache;
 try{if(self.caches){cache=await caches.open('prism-data-v2');if(allowCache)response=await cache.match(url);if(response)source='cache';}}catch{}
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),45000);
 try{
  if(!response)response=await fetch(url,{signal:controller.signal});if(!response.ok)throw Error(label+'下载失败（'+response.status+'）');
  let bytes;if(response.body){const reader=response.body.getReader(),parts=[];let received=0;for(;;){const {done,value}=await reader.read();if(done)break;parts.push(value);received+=value.length;currentProgress({phase:label,source,received,total:info.bytes});}bytes=new Uint8Array(received);let offset=0;for(const p of parts){bytes.set(p,offset);offset+=p.length;}}else bytes=new Uint8Array(await response.arrayBuffer());
  const compressed=bytes[0]===31&&bytes[1]===139;
  if(compressed&&self.crypto?.subtle){const hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');if(hash!==info.sha256){await cache?.delete(url);throw Error('数据校验失败，请清除数据缓存后重试');}}
  const raw=compressed?await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text():new TextDecoder().decode(bytes);
  const value=JSON.parse(raw);if(source==='network'&&cache)try{await cache.put(url,new Response(bytes,{headers:{'Content-Type':'application/octet-stream'}}));}catch{}
  timings.push({label,source,bytes:bytes.length,ms:Math.round(now()-started)});return value;
 }catch(e){if(source==='cache'){try{await cache?.delete(url);}catch{}return cachedData(info,label,false);}if(e.name==='AbortError')throw Error('数据下载超时，请检查网络并点击重试');throw e;}finally{clearTimeout(timeout);}
}
async function metadata(){if(common)return;const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),30000);try{const r=await fetch(new URL('./data/manifest.json',import.meta.url),{cache:'no-cache',signal:controller.signal});if(!r.ok)throw Error('版本清单下载失败');manifest=await r.json();}catch(e){if(e.name==='AbortError')throw Error('版本清单下载超时，请重试');throw e;}finally{clearTimeout(timer);}common=await cachedData(manifest.common,'公共规则');if(common.manifest.catalog_sha256!==manifest.snapshot){common=undefined;throw Error('数据版本不一致，请重试');}}
async function catalog(job='WHM'){await metadata();const family=previewJob(job)?.family??manifest.jobs[job];if(!family)throw Error('职业不存在');if(loaded.has(family))return loaded.get(family);if(inflight.has(family))return inflight.get(family);const p=(async()=>{const items=await cachedData(manifest.chunks[family],'职业装备');let supplement=acquisitions.get(family);if(!supplement){supplement=await loadJSON(new URL('./acquisition/'+family+'.json.gz?v=0.9.1',import.meta.url));acquisitions.set(family,supplement);}const c=new Catalog({...common,items:enrichSources(items,supplement)});c.supplement=supplement;loaded.set(family,c);if(loaded.size>3)loaded.delete(loaded.keys().next().value);return c;})();inflight.set(family,p);try{return await p;}finally{inflight.delete(family);}}
function preview(c,args){const p=c.preview(args.scenario,args.entries,args.food_id,args.food_quality);p.stat_analysis=statAnalysis(c,p.scenario,p);p.items_info=Object.fromEntries(Object.values(args.entries).map(x=>[x.id,c.items.get(x.id)]));return p;}
async function projectCatalog(raw){if(!raw||typeof raw!=='object')throw Error('项目内容无效');if(!Array.isArray(raw.snapshots??[])||(raw.snapshots?.length??0)>100)throw Error('对照方案数量无效');const jobs=[...new Set([raw.scenario?.job,...(raw.snapshots??[]).map(x=>x.scenario?.job)])];if(jobs.some(j=>!Object.hasOwn(common.jobs,j)&&!previewJob(j)))throw Error('项目职业无效');const cs=[];for(const j of jobs)cs.push(await catalog(j));if(cs.length===1)return cs[0];const items=new Map(cs.flatMap(c=>[...c.items]));return new Catalog({...common,items:[...items.values()]});}
self.onmessage=async({data:{id,method,args={}}})=>{try{
 currentProgress=p=>postMessage({id,loadProgress:p});let value;
 if(method==='load'){await catalog(args.job||'WHM');value={manifest:common.manifest,jobs:addPreviewJobs(common.jobs),levels:common.levels,duties:common.duties,ui:common.ui,foods:[...(await catalog(args.job||'WHM')).foods.values()],medicines:common.medicines??[],sourceCoverage:common.sourceCoverage,caps:Object.keys(common.caps),timings};}
 else if(method==='clear-cache'){try{await caches.delete('prism-data-v2');}catch{}value=true;}
 else if(method==='evercold-prep'){
  if(!Object.hasOwn(prepJobs,args.job)||!prepLevels.includes(args.level))throw Error('备装等级或职业无效');
  value=getPrepCandidates(await catalog(prepJobs[args.job].reference),args.job,args.level);
 }
 else if(method==='diagnostics')value={timings,loaded:[...loaded.keys()],snapshot:manifest?.snapshot,manifest};
 else if(method==='parse'){
  await metadata();let raw=typeof args==='string'?await fromExternal(args,common):args;
  if(raw?.project)raw=raw.project;
  if(raw?.items||raw?.sets)raw=await fromExternal(raw,common);
  const c=await projectCatalog(raw);
  value=acceptExternal(c,raw);
 }else{
  const c=['payload','transfer'].includes(method)?await projectCatalog(args):await catalog(args.scenario?.job);
  if(method==='ensure')value=true;
  else if(method==='recommend')value=await recommend(c,args.scenario,args.options,p=>postMessage({id,progress:p}));
  else if(method==='query'){const text=args.text??'',english=/[A-Za-z]{3}/.test(text)?await namesFor(args.scenario.job):null;const rows=c.query(c.scenario(args.scenario),args.position,english?'':text,args.maxIL).filter(g=>(!english||`${g.name} ${g.id} ${g.source} ${english[g.name]??''}`.toLowerCase().includes(text.toLowerCase()))&&itemAllowed(g,args)&&(!args.relicFamily||(args.relicFamily==='custom'?!!ruleFor(c,g,args.scenario.job):(ruleFor(c,g,args.scenario.job)?.family??relicFamily(g))===args.relicFamily))&&(!args.minIL||g.level>=args.minIL)&&(!args.rarity||g.rarity===args.rarity));value={items:rows.slice(0,150),total:rows.length};}
  else if(method==='items'){if(!Array.isArray(args.ids)||args.ids.length>32)throw Error('物品请求无效');value=args.ids.map(id=>c.items.get(id)??c.supplement?.items[id]).filter(Boolean);}
  else if(method==='preview')value=preview(c,args);
  else if(method==='payload')value=c.payload(args.scenario,args.entries,args.food_id,args.snapshots,args.prism,args.food_quality);
  else if(method==='duty')value=c.applyDuty(args.scenario,args.id);
  else if(method==='editor'){const g=c.items.get(args.id);if(!g)throw Error('装备不存在');value={gear:g,rule:ruleFor(c,g,args.scenario.job)};}
  else if(method==='link-relic')value=linkPairedEntries(c,c.scenario(args.scenario),args.entries,args.position);
  else if(method==='potency'){const p=c.preview(args.scenario,args.entries,args.food_id,args.food_quality),options={...(args.options??{})};if(options.actionId){if(previewJob(p.scenario.job))throw Error('前瞻职业仅支持手动输入威力');const action=(await actionList(p.scenario.job)).find(a=>a.id===options.actionId&&a.level<=p.scenario.effective_level);if(!action)throw Error('此技能不适用于当前职业或同步等级');const model=actionOptions(action,p.scenario.job,p.scenario.effective_level,options.actionVariant??'base');if(!model)throw Error('此技能尚未安装精确计算配置');Object.assign(options,model);}value=potencyPreview(c,p.scenario,p,options);if(options.medicineId){const medicine=common.medicines?.find(m=>m.id===options.medicineId);if(!medicine||medicine.stat!==c.d.jobs[p.scenario.job].main)throw Error('爆发药与职业主属性不匹配');if(!['NQ','HQ'].includes(options.quality??'HQ'))throw Error('药品品质无效');const nq=options.quality==='NQ',gain=Math.min(nq?medicine.nq_cap:medicine.cap,Math.floor(p.stats[medicine.stat]*(nq?medicine.nq_rate:medicine.rate)));const before=value;value=potencyPreview(c,p.scenario,p,{...options,mainStatBonus:gain});value.without_medicine=before;value.medicine={...medicine,gain};}}
  else if(method==='transfer'){if(c.d.jobs[args.scenario.job].role&&!previewJob(args.scenario.job))c.actionRows=await actionList(args.scenario.job);const project=c.payload(args.scenario,args.entries,args.food_id,args.snapshots,args.prism,args.food_quality);value={project,text:toText(c,project),csv:toCsv(c,project)};try{value.asvel=toAsvel(c,project);}catch(e){value.asvelError=e.message;}try{value.xivgear=toXivgear(c,project);value.xivgearUrl='https://xivgear.app/?page='+encodeURIComponent('importset|'+JSON.stringify(value.xivgear));}catch(e){value.xivgearError=e.message;}}
  else throw Error('未知操作');
 }
 postMessage({id,value});
 }catch(e){postMessage({id,error:e.message});}};



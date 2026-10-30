import {names,slots} from './core.js?v=0.9.0';
import {isEnglish,localizedName,translate} from './locale.js?v=0.9.0';
import {materiaName,materiaLink,materiaIcon} from './materia.js?v=0.9.0';
import {wikiItem,wikiPage} from './gear-model.js?v=0.9.0';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text=(cn,en)=>isEnglish()?en:cn;
const name=s=>isEnglish()?localizedName(s):s;
const num=n=>Number(n).toLocaleString(isEnglish()?'en-US':'zh-CN',{maximumFractionDigits:1});
export const iconURL=icon=>Number.isInteger(Number(icon))&&Number(icon)>0?'https://v2.xivapi.com/api/asset?path=ui/icon/'+String(Math.floor(Number(icon)/1000)*1000).padStart(6,'0')+'/'+String(icon).padStart(6,'0')+'.tex&format=png':null;
const itemIcon=(id,meta)=>meta.sourceItems?.[id]?.icon??meta.ui?.icons?.[id];
const image=(icon,icons,css='source-icon')=>icons&&iconURL(icon)?'<img class="'+css+'" src="'+iconURL(icon)+'" width="28" height="28" alt="" loading="lazy" referrerpolicy="no-referrer">':'';
const link=(href,label,attrs='')=>'<a href="'+href+'" target="_blank" rel="noopener" '+attrs+'>'+esc(label)+'</a>';
const categories={duty:['副本掉落','Duty drop'],container:['装备箱','Equipment coffer'],craft:['制作','Crafting'],quest:['任务','Quest'],vendor:['商店购买','Vendor'],exchange:['兑换','Exchange'],venture:['雇员探险','Retainer venture'],fate:['FATE','FATE']};
export function sourceLabel(d){const row=categories[d.kind]??categories.exchange;return text(...row);}
export function sourceReference(d,g,meta){
 if(d.kind==='duty')return {href:wikiPage(d.name),title:d.name};
 if(d.kind==='quest')return {href:wikiPage('任务:'+d.name),title:d.name};
 if(d.kind==='container')return {href:wikiItem(d.container_id,d.name),title:d.name};
 if(d.kind==='craft')return {href:wikiItem(g.id,g.name),title:(meta.jobs?.[d.job]?.name??d.job??'')+' Lv.'+d.level+(d.stars?' '+ '★'.repeat(d.stars):'')+text(' 配方',' recipe')};
 const npc=(d.npcs??[{name:d.npc_name}]).find(n=>n.name);
 return npc?{href:wikiPage(npc.name),title:npc.name}:{href:wikiItem(g.id,g.name),title:d.name||g.name};
}
export function acquisitionHTML(g,meta,limit=2,icons=true){
 const rows=(g.sources??[]).slice().sort((a,b)=>Number(b.kind==='container')-Number(a.kind==='container')).map(d=>{
 const ref=sourceReference(d,g,meta),costs=d.materials??d.costs??[],npcs=d.npcs??[{name:d.npc_name,map:d.map,x:d.x,y:d.y}];
 const location=npcs.filter(n=>n.name||n.map).map(n=>[n.name,n.map,n.x!=null?'X:'+n.x+' Y:'+n.y:''].filter(Boolean).map(name).map(esc).join(' · ')).join(' / ');
 const detail=[d.kind==='duty'&&d.level?'Lv.'+d.level:'',d.via?name(d.via):'',d.chest?text('宝箱 ','Chest ')+d.chest:'',d.kind==='quest'?(d.method==='quest_reward'?text('任务奖励','Quest reward'):d.method==='quest_exchange'?text('任务内兑换','Quest exchange'):text('任务流程相关','Quest progression')):'',d.quality||'',location,d.random?text('随机获得','Random reward'):''].filter(Boolean).join(' · ');
 const costRows=costs.map(v=>'<span class="source-cost-row">'+image(v.icon??itemIcon(v.id,meta),icons)+link(wikiItem(v.id,v.name),name(v.name),'data-game-name')+'<b class="source-amount">×'+num(v.amount)+'</b><button type="button" class="source-trace" data-source-item="'+Number(v.id)+'" data-source-name="'+esc(v.name)+'" aria-label="'+esc(text('追溯来源：','Trace source: ')+name(v.name))+'">'+text('追溯','Trace')+'</button></span>').join('');
 const duties=d.kind==='container'&&d.duties?.length?'<div class="coffer-duties">'+d.duties.map(x=>link(wikiPage(x.name),name(x.name),'data-game-name')).join('')+'</div>':'';
 return '<div class="source-detail" data-source-kind="'+esc(d.kind)+'"><span class="source-category">'+sourceLabel(d)+'</span><div class="source-heading">'+image(d.icon??(d.kind==='container'?itemIcon(d.container_id,meta):null),icons)+link(ref.href,name(ref.title),'class="source-title" data-game-name')+'</div>'+(detail?'<small class="source-location">'+esc(detail)+'</small>':'')+(costRows?(d.materials?'<details class="recipe-materials"><summary>'+text('制作材料','Recipe materials')+' · '+costs.length+text('种 · 每次产出 ',' types · Yield ')+num(d.yield??1)+'</summary>':'')+'<div class="source-costs">'+costRows+'</div>'+(d.materials?'</details>':''):'')+duties+'</div>';
 });
 if(!rows.length)return '<div class="source-detail"><span class="source-category">'+text('获取途径','Acquisition')+'</span>'+link(wikiItem(g.id,g.name),name(g.name),'class="source-title" data-game-name')+(g.source?'<small>'+esc(name(g.source))+'</small>':'')+'</div>';
 return rows.slice(0,limit).join('')+(rows.length>limit?'<details class="source-expanded"><summary>'+text('展开全部 '+rows.length+' 条来源','Show all '+rows.length+' sources')+'</summary>'+rows.slice(limit).join('')+'</details>':'');
}
const statName=k=>isEnglish()?translate(names[k]??k):(names[k]??k);
export function statTable(stats){return '<dl class="detail-stats">'+Object.entries(stats??{}).filter(([,n])=>n).map(([k,n])=>'<div><dt>'+esc(statName(k))+'</dt><dd>'+num(k==='DLY'?n/1000:n)+(k==='DLY'?text(' 秒',' s'):'')+'</dd></div>').join('')+'</dl>';}
export function detailHTML({g,v,pos,meta,icons=true}){
 const x=v.entry,synced=v.sync_target!==null,icon=g.icon??meta.ui?.icons?.[g.id];
 const melds=(x.materias??[]).map((m,i)=>{if(!m)return '';const detail=v.melds?.find(z=>z.index===i);return '<li>'+ (icons?'<img src="'+materiaIcon(...m)+'" width="28" height="28" alt="" loading="lazy">':'')+'<div>'+link(materiaLink(...m),isEnglish()?localizedName(materiaName(...m)):materiaName(...m),'data-game-name')+'<small>'+text(i<g.materiaSlot?'安全孔 ':'禁忌孔 ',i<g.materiaSlot?'Guaranteed slot ':'Overmeld slot ')+(i+1)+'</small></div><strong>'+esc(statName(m[0]))+' +'+num(synced?0:detail?.gain??0)+'</strong><small>'+(synced?text('同步后失效','Disabled by sync'):detail?.waste?text('溢出 ','Overcap ')+num(detail.waste):text('全部生效','Fully effective'))+'</small></li>';}).join('');
 const groups=[...new Set((g.sources??[]).map(d=>d.kind))];
 return '<div class="equipment-detail-top"><div class="equipment-detail-identity">'+image(icon,icons,'detail-item-icon')+'<div><p class="eyebrow">'+esc(isEnglish()?translate(slots[pos]):slots[pos])+' / i'+g.level+'</p><h2 id="equipment-detail-title" data-game-name>'+esc(name(g.name))+'</h2><p>Lv.'+g.equipLevel+' · '+esc(x.quality)+(g.unique?' · '+text('独占','Unique'):'')+(g.untradable?' · '+text('不可交易','Untradable'):'')+'</p></div></div><button type="button" data-detail-close autofocus aria-label="'+text('关闭装备详情','Close equipment details')+'">✕</button></div><div class="equipment-detail-body" data-no-translate><section class="detail-primary"><p class="eyebrow">'+text('装备属性','EQUIPMENT STATS')+'</p><h3>'+text(synced?'当前有效属性 · 同步至 i'+v.sync_target:'当前有效属性',synced?'Effective stats · Synced to i'+v.sync_target:'Effective stats')+'</h3>'+statTable({...v.stats,...v.defense})+'<details class="detail-native"><summary>'+text(synced?'查看原始属性 · i':'装备本体属性 · 不含魔晶石 · i',synced?'Show native stats · i':'Item stats before materia · i')+g.level+'</summary>'+statTable({...v.native,...v.native_defense})+'</details>'+(x.customStats?'<div class="detail-allocation"><h4>'+text('肝武副属性分配','Relic stat allocation')+'</h4>'+statTable(x.customStats)+'</div>':'')+'</section><section><p class="eyebrow">'+text('魔晶石镶嵌','MATERIA')+'</p><h3>'+text('镶嵌收益','Meld gains')+'</h3>'+(melds?'<ol class="detail-melds">'+melds+'</ol>':'<p class="quiet">'+text(g.materiaSlot?'尚未镶嵌魔晶石':'该装备没有魔晶石孔',g.materiaSlot?'No materia melded':'This item has no materia slots')+'</p>')+'</section><section class="detail-acquisition"><p class="eyebrow">'+text('获取指南','ACQUISITION')+'</p><h3>'+text('装备来源','Where to obtain')+'</h3>'+ (groups.length?groups.map(kind=>'<div class="detail-source-group"><h4>'+sourceLabel({kind})+'</h4>'+acquisitionHTML({...g,sources:g.sources.filter(d=>d.kind===kind)},meta,Number.MAX_SAFE_INTEGER,icons)+'</div>').join(''):acquisitionHTML(g,meta,20,icons))+'</section></div><div class="equipment-detail-footer">'+link(wikiItem(g.id,g.name),text('在国服维基查看 ','Open item wiki ')+name(g.name)+' ↗','data-game-name')+'<span>ITEM / '+Number(g.id)+'</span></div>';
}
export function sourceItemIDs(g){return [...new Set((g.sources??[]).flatMap(d=>[d.container_id,...(d.materials??d.costs??[]).map(v=>v.id)]).filter(id=>Number.isInteger(id)&&id>0))];}
export function mountEquipmentDetails({rpc,getBuild,getPreview,meta,hideTooltip}){
 const dialog=document.createElement('dialog');dialog.id='equipment-detail-dialog';dialog.className='equipment-detail-dialog';dialog.setAttribute('aria-labelledby','equipment-detail-title');document.body.append(dialog);
 let selected=null,opener=null,generation=0;const metadata=new Map(),pending=new Map();meta.sourceItems??={};
 const icons=()=>document.body.dataset.icons!=='off';
 const imageErrors=root=>{for(const img of root.querySelectorAll('img'))img.onerror=()=>img.remove();};
 function current(pos){const p=getPreview(),v=p?.items[pos],g=p?.items_info?.[v?.entry.id];return g?{g,v,pos,meta,icons:icons()}:null;}
 function paint(){const data=current(selected);if(!data){dialog.close();return;}dialog.innerHTML=detailHTML(data);dialog.querySelector('[data-detail-close]').onclick=()=>dialog.close();imageErrors(dialog);}
 async function hydrate(gs,scenario){if(!icons())return;const ids=[...new Set(gs.flatMap(sourceItemIDs))].filter(id=>!metadata.has(id));const missing=ids.filter(id=>!pending.has(id)),tasks=ids.filter(id=>pending.has(id)).map(id=>pending.get(id));for(let i=0;i<missing.length;i+=32){const batch=missing.slice(i,i+32);const task=rpc('items',{scenario,ids:batch}).then(rows=>{for(const id of batch)metadata.set(id,null);for(const g of rows){metadata.set(g.id,g);meta.sourceItems[g.id]=g;}}).finally(()=>{for(const id of batch)pending.delete(id);});for(const id of batch)pending.set(id,task);tasks.push(task);}await Promise.all(tasks);}
 document.getElementById('gear').addEventListener('click',e=>{const target=e.target.closest('[data-inspect]');if(!target)return;e.preventDefault();const data=current(target.dataset.inspect);if(!data)return;selected=data.pos;opener=target;hideTooltip();paint();if(!dialog.open)dialog.showModal();const token=++generation,build=getBuild();hydrate([data.g],build.scenario).then(()=>{if(token===generation&&dialog.open){
  const scroll=dialog.scrollTop,focused=document.activeElement,trace=focused?.dataset.sourceItem,href=focused?.getAttribute('href'),isClose=focused?.hasAttribute('data-detail-close');
  const selector='a,button,summary,[tabindex]',focusIndex=[...dialog.querySelectorAll(selector)].indexOf(focused),opened=[...dialog.querySelectorAll('details')].map(el=>el.open);
  paint();
  [...dialog.querySelectorAll('details')].forEach((el,i)=>{el.open=opened[i]??false;});
  const candidates=[...dialog.querySelectorAll(selector)],replacement=isClose?dialog.querySelector('[data-detail-close]'):trace?candidates.find(el=>el.dataset.sourceItem===trace):href?candidates.find(el=>el.getAttribute('href')===href):candidates[focusIndex];
  replacement?.focus({preventScroll:true});dialog.scrollTop=scroll;
 }}).catch(()=>{});});
 dialog.addEventListener('close',()=>{generation++;selected=null;if(opener?.isConnected)opener.focus({preventScroll:true});opener=null;});
 dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const box=dialog.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close();});
 document.addEventListener('prism-language-ready',()=>{if(dialog.open)paint();});
 return {render(p){if(dialog.open)dialog.close();const token=++generation,build=getBuild();if(!p||!build||!icons())return;const gs=Object.values(p.items_info??{});hydrate(gs,build.scenario).then(()=>{if(token!==generation||getPreview()!==p||!icons())return;for(const wrap of document.querySelectorAll('#gear [data-source-gear]')){const g=p.items_info[wrap.dataset.sourceGear];if(g){wrap.innerHTML=acquisitionHTML(g,meta,2,true);imageErrors(wrap);}}}).catch(()=>{});}};
}

import {gcd,jobHaste} from './combat-rules.js?v=0.9.1';
import {names} from './core.js?v=0.9.1';
import {escapeHTML as esc} from './presentation.js?v=0.9.1';
import {isEnglish,localizedName} from './locale.js?v=0.9.1';

export function speedTiers({speed,level,haste=0,limit=6,max=10000}){
 if(!Number.isInteger(speed)||!level||!Number.isFinite(level.sub)||!(level.div>0)||speed<level.sub||speed>max||!Number.isInteger(limit)||limit<1||limit>50||!Number.isFinite(haste)||haste<0||haste>=100)throw Error('速度或等级参数无效');
 const rows=[];let previous=null;
 for(let n=level.sub;n<=max;n++){const period=gcd(n,level,haste);if(period!==previous){if(n>speed){rows.push({speed:n,gcd:period,points:n-speed});if(rows.length===limit)break;}previous=period;}}
 return {current:gcd(speed,level,haste),rows};
}
export function foodProjection(food,base,quality='HQ'){
 if(!['HQ','NQ'].includes(quality))throw Error('食品品质无效');
 const f=quality==='NQ'?food?.nq:food;if(!f)throw Error('此食品品质没有已核对数据');
 return Object.entries(f.stats).map(([stat,cap])=>{const value=Number(base[stat]??0),rate=f.statRates?.[stat]??null;if(!Number.isInteger(value)||value<0||value>100000)throw Error('基础属性须为0至100000的整数');const gain=rate===null?cap:Math.min(cap,Math.floor(value*rate/100));return {stat,base:value,rate,cap,gain,total:value+gain,capAt:rate>0?Math.ceil(cap*100/rate):null};});
}

export function mountCalculators({meta,getBuild,message}){
 const $=id=>document.getElementById(id),t=(zh,en)=>isEnglish()?en:zh;
 let current=null;
 const battle=Object.entries(meta.jobs).filter(([,j])=>j.role);
 $('tier-job').innerHTML=battle.map(([key,j])=>`<option value="${key}">${esc(j.name)} · ${key}</option>`).join('');$('tier-job').value='WHM';
 function tiers(){try{const job=$('tier-job').value,lv=Number($('tier-level').value),l=meta.levels[lv];if(!l||lv<meta.jobs[job].min_level)throw Error(t('此等级尚未开放所选职业','This job is unavailable at this level'));const speed=Number($('tier-speed').value),haste=jobHaste(job,lv),out=speedTiers({speed,level:l,haste:$('tier-haste').value==='active'?haste.percent:0});$('tier-results').innerHTML=`<div class="tool-highlight"><strong>${out.current.toFixed(2)}<small> s</small></strong><span>${t('当前 GCD','Current GCD')}${haste.percent&&$('tier-haste').value==='active'?' · '+esc(haste.name)+' −'+haste.percent+'%':''}</span></div><div class="compare-scroll"><table class="compare-table"><thead><tr><th>${t('后续 GCD 档位','Next GCD tier')}</th><th>${t('面板速度','Speed stat')}</th><th>${t('还需点数','Points needed')}</th></tr></thead><tbody>${out.rows.map(r=>`<tr><td>${r.gcd.toFixed(2)} s</td><td>${r.speed}</td><td>+${r.points}</td></tr>`).join('')}</tbody></table></div>`;}catch(e){$('tier-results').textContent=e.message;}}
 for(const id of ['tier-job','tier-level','tier-speed','tier-haste'])$(id).addEventListener('change',tiers);
 $('tier-use-set').onclick=()=>{const b=getBuild();if(!b||!current||!meta.jobs[b.scenario.job].role){message(t('先选择一套战斗职业装备','Select a combat gear set first'));return;}$('tier-job').value=b.scenario.job;$('tier-level').value=String(b.scenario.effective_level);const key=['INT','MND'].includes(meta.jobs[b.scenario.job].main)?'SPS':'SKS';$('tier-speed').value=current.stats[key];tiers();};
 const allFoods=meta.foods.slice().sort((a,b)=>b.level-a.level||a.id-b.id);
 function fillFood(){const keep=$('food-lab-item').value,q=$('food-lab-search').value.trim().toLowerCase();const rows=allFoods.filter(f=>!q||`${f.name} ${localizedName(f.name)} ${f.id}`.toLowerCase().includes(q));$('food-lab-item').innerHTML=rows.map(f=>`<option value="${f.id}">i${f.level} ${esc(localizedName(f.name))}</option>`).join('');if(rows.some(f=>String(f.id)===keep))$('food-lab-item').value=keep;foodInputs();}
 function foodInputs(){const f=allFoods.find(f=>f.id===Number($('food-lab-item').value)),old=Object.fromEntries([...$('food-lab-bases').querySelectorAll('input')].map(i=>[i.dataset.base,i.value]));$('food-lab-bases').innerHTML=f?Object.keys(f.stats).map(k=>`<label>${esc(names[k]??k)}<input type="number" min="0" max="100000" step="1" data-base="${k}" value="${esc(old[k]??current?.before_food?.[k]??0)}" required></label>`).join(''):'';foodCalc();}
 function foodCalc(){const f=allFoods.find(f=>f.id===Number($('food-lab-item').value));if(!f){$('food-lab-results').textContent=t('没有符合条件的食品','No matching food');return;}try{const bases=Object.fromEntries([...$('food-lab-bases').querySelectorAll('input')].map(i=>{if(i.value==='')throw Error(t('请填写进食前属性','Enter stats before food'));return[i.dataset.base,Number(i.value)];})),rows=foodProjection(f,bases,$('food-lab-quality').value);$('food-lab-results').innerHTML=`<div class="compare-scroll"><table class="compare-table"><thead><tr><th>${t('属性','Stat')}</th><th>${t('实际增加','Actual gain')}</th><th>${t('进食后','With food')}</th><th>${t('吃满上限所需属性','Base stat to reach cap')}</th></tr></thead><tbody>${rows.map(r=>`<tr><th>${esc(names[r.stat]??r.stat)}</th><td>+${r.gain} / ${r.cap}</td><td>${r.total}</td><td>${r.capAt??'—'}</td></tr>`).join('')}</tbody></table></div>`;}catch(e){$('food-lab-results').textContent=e.message;}}
 $('food-lab-search').oninput=fillFood;$('food-lab-item').onchange=foodInputs;$('food-lab-quality').onchange=foodCalc;$('food-lab-bases').addEventListener('input',foodCalc);
 $('food-lab-use-set').onclick=()=>{if(!current){message(t('先选择或推荐装备','Select or recommend equipment first'));return;}for(const i of $('food-lab-bases').querySelectorAll('input'))i.value=current.before_food[i.dataset.base]??0;foodCalc();};
 document.addEventListener('prism-language-ready',()=>{tiers();fillFood();});tiers();fillFood();
 return{render(p){current=p;}};
}

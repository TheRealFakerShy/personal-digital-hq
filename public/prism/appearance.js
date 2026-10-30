const KEY='ljl-prism-appearance-v1';
export const themes=[
 {id:'astrolabe',name:'天仪 · 以太观测台',note:'星环仪 / 径向刻度与仪表',scene:'constellation',palette:'cyan',font:'anthropic-ui'},
 {id:'codex',name:'秘典 · 羊皮与朱砂',note:'书页分栏 / 章节与印记',scene:'none',palette:'amber',font:'anthropic-ui'},
 {id:'prism',name:'折光 · 液态玻璃',note:'透亮曲面 / 冷光边缘',scene:'none',palette:'cyan',font:'prism-sans'},
 {id:'hrothgar',name:'苍鬃 · 暖灯酒馆',note:'硌狮族同伴 / 铜饰、皮革与烛光',scene:'hrothgar-art',palette:'amber',font:'anthropic-ui'},
 {id:'namazu',name:'鲶灯 · 水畔灯市',note:'鲶鱼精 / 漆光与浮灯',scene:'namazu-art',palette:'cyan',font:'prism-sans'},
 {id:'golden-frog',name:'金呱 · 琥珀画廊',note:'黄金呱 / 象牙纸、鎏金与展签',scene:'golden-frog-art',palette:'amber',font:'prism-serif'},
 {id:'river-crown',name:'泓冠 · 钓场手帖',note:'黄金呱与鱼皇 / 湖蓝、金线与远山',scene:'river-crown-art',palette:'cyan',font:'anthropic-ui'},
 {id:'astral-mage',name:'星蚀 · 黑魔法阵',note:'熊头套黑魔 / 切面、星芒与紫晶',scene:'astral-mage-art',palette:'violet',font:'anthropic-ui'},
 {id:'lumen',name:'光庭 · 铂金',note:'建筑留白 / 精细银线',scene:'constellation',palette:'cyan',font:'prism-sans'},
 {id:'nocturne',name:'夜曲 · 黑金',note:'克制的金属光泽',scene:'none',palette:'amber',font:'prism-serif'},
 {id:'porcelain',name:'青瓷 · 温润',note:'柔和曲面与沉静绿意',scene:'none',palette:'cyan',font:'prism-serif'},
 {id:'aurora',name:'极光 · 光谱',note:'流动的色彩与光晕',scene:'crystal',palette:'violet',font:'prism-sans'},
 {id:'terminal',name:'终端 · 精密',note:'清晰网格与精确数字',scene:'none',palette:'cyan',font:'prism-mono'},
 {id:'atelier',name:'画室 · 纸与墨',note:'温暖纸感与衬线标题',scene:'none',palette:'amber',font:'prism-serif'}
];
export const preferenceControls={design:'design',background:'background',theme:'theme',glass:'glass',size:'text-size',font:'font',palette:'palette',density:'density',contrast:'contrast',motion:'motion',icons:'icons',width:'workspace-width',sceneStrength:'scene-strength',pointer:'pointer-light',ambient:'ambient',layout:'settings-gear-layout'};
export function normalizeFont(font){
 const migrated={'editorial-ui':'prism-serif','horizon-ui':'prism-sans','clear-ui':'prism-sans'};
 return typeof font==='string'&&font.length>0&&font.length<=100?(Object.hasOwn(migrated,font)?migrated[font]:font):'anthropic-ui';
}
export function normalizeAppearance(raw={}){
 const p=raw&&typeof raw==='object'?raw:{},one=(key,values,fallback)=>values.includes(p[key])?p[key]:fallback;
 return {...p,design:one('design',themes.map(x=>x.id),'prism'),background:one('background',['none','crystal','constellation','fatcat','namazu','hrothgar-art','namazu-art','golden-frog-art','river-crown-art','astral-mage-art'],'none'),theme:one('theme',['dark','light','system'],'system'),glass:one('glass',['soft','clear','frost','solid'],'soft'),size:one('size',['16','18','20'],String(p.size)==='18'?'18':String(p.size)==='20'?'20':'16'),font:normalizeFont(p.font),palette:one('palette',['cyan','violet','amber','rose'],'cyan'),density:one('density',['comfortable','compact'],'comfortable'),contrast:one('contrast',['normal','high'],'normal'),motion:one('motion',['system','subtle','reduce'],'system'),icons:one('icons',['on','off'],'on'),width:one('width',['wide','focused'],'wide'),sceneStrength:Number.isFinite(Number(p.sceneStrength))?Math.max(0,Math.min(70,Math.round(Number(p.sceneStrength)))):38,pointer:one('pointer',['on','off'],'on'),ambient:one('ambient',['on','off'],'on'),layout:one('layout',['cards','list'],'cards')};
}
export function preferences(){try{return normalizeAppearance(JSON.parse(localStorage.getItem(KEY)||'{}'));}catch{return normalizeAppearance();}}
export function motionAllowed(){return document.body.dataset.motion!=='reduce'&&!matchMedia('(prefers-reduced-motion: reduce)').matches;}
export function transition(update){if(motionAllowed()&&document.startViewTransition&&!document.documentElement.dataset.transitioning){document.documentElement.dataset.transitioning='true';const t=document.startViewTransition(update);t.finished.catch(()=>{}).finally(()=>delete document.documentElement.dataset.transitioning);return t.updateCallbackDone.catch(()=>{});}update();return Promise.resolve();}
export function applyAppearance(raw){
 const p=normalizeAppearance(raw),body=document.body;body.dataset.typeface=p.font;
 for(const key of ['design','background','glass','palette','density','contrast','motion','icons','width','pointer','ambient','layout'])body.dataset[key]=p[key];
 body.dataset.theme=p.theme==='system'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):p.theme;
 const font={'anthropic-ui':'"User Sans", "Anthropic Local Sans", "Geist", "Noto Sans SC"','openai-ui':'"User Sans", "OpenAI Local", "Geist", "Noto Sans SC"','licensed-ui':'"User Sans", "Geist", "Noto Sans SC"','prism-sans':'"Geist", "Noto Sans SC"','prism-serif':'"Lora", "Noto Sans SC"','prism-mono':'"Geist Mono", "Noto Sans SC"','system-ui':'system-ui'}[p.font]??JSON.stringify(p.font);
 document.documentElement.style.setProperty('--font',font);document.documentElement.style.setProperty('--size',p.size+'px');document.documentElement.style.setProperty('--scene-strength',p.sceneStrength/100);
 for(const[key,id]of Object.entries(preferenceControls)){const el=document.getElementById(id);if(!el)continue;if(key==='font'&&![...el.options].some(x=>x.value===p.font)){const o=new Option(p.font,p.font);el.add(o);}el.value=String(p[key]);}
 const gear=document.getElementById('gear-layout');if(gear)gear.value=p.layout;
 for(const el of document.querySelectorAll('button[data-design]'))el.setAttribute('aria-pressed',String(el.dataset.design===p.design));
 const output=document.getElementById('scene-strength-value');if(output)output.value=p.sceneStrength+'%';
 document.dispatchEvent(new Event('prism-appearance-ready'));
}
export function mountAppearance({tab,message,onIcons}){
 const $=id=>document.getElementById(id),gallery=document.querySelector('.design-gallery');
 gallery.innerHTML=themes.map(t=>`<button type="button" data-design="${t.id}" aria-pressed="false"><i aria-hidden="true"></i><b>${t.name}</b><small>${t.note}</small><span class="theme-selected" aria-hidden="true">✓</span></button>`).join('');
 $('design').innerHTML=themes.map(t=>`<option value="${t.id}">${t.name}</option>`).join('');
 function save(raw,animate=false){const p=normalizeAppearance(raw),apply=()=>applyAppearance(p);if(animate)transition(apply);else apply();try{localStorage.setItem(KEY,JSON.stringify(p));}catch{message('外观已应用；浏览器未允许保存设定。');}}
 for(const[key,id]of Object.entries(preferenceControls))$(id).addEventListener(key==='sceneStrength'?'input':'change',()=>{save({...preferences(),[key]:$(id).value},['design','theme'].includes(key));if(key==='icons')onIcons();});
 gallery.addEventListener('click',e=>{const t=themes.find(t=>t.id===e.target.closest('[data-design]')?.dataset.design);if(t)save({...preferences(),design:t.id,background:t.scene,palette:t.palette,font:t.font},true);});
 $('quick-theme').onclick=()=>save({...preferences(),theme:document.body.dataset.theme==='dark'?'light':'dark'},true);
 const open=async section=>{await tab('settings');if(section){const target=$('settings-'+section);target?.scrollIntoView({behavior:motionAllowed()?'smooth':'instant',block:'start'});}else $('settings-heading').scrollIntoView({block:'start'});};
 $('quick-settings').onclick=()=>open();for(const el of document.querySelectorAll('[data-open-settings]'))el.onclick=()=>open(el.dataset.openSettings);
 $('reset-appearance').onclick=()=>save({job:preferences().job},true);
 $('gear-layout').addEventListener('change',()=>save({...preferences(),layout:$('gear-layout').value}));
 addEventListener('keydown',e=>{if((e.metaKey||e.ctrlKey)&&e.key===','&&!e.altKey){e.preventDefault();open();}});
 matchMedia('(prefers-color-scheme: light)').addEventListener('change',()=>{if(preferences().theme==='system')applyAppearance(preferences());});
 applyAppearance(preferences());
}

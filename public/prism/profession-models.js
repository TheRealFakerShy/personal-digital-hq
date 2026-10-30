// Profession planning uses player-selected targets before preference scores.
// These are stat/melding plans; recipe execution and catch probability are separate systems.
export const craftJobs=['CRP','BSM','ARM','GSM','LTW','WVR','ALC','CUL'];
export const gatherJobs=['MIN','BTN','FSH'];
export const professionKind=job=>craftJobs.includes(job)?'craft':gatherJobs.includes(job)?'gather':null;
export const professionKeys=job=>professionKind(job)==='craft'?['CMS','CRL','CP']:professionKind(job)==='gather'?['GTH','PCP','GP']:[];
const gatheringSource='https://www.icy-veins.com/ffxiv/gathering-dol-endgame-melding-stat-priority';
const ewSource='https://jp.finalfantasyxiv.com/lodestone/character/19859416/blog/5336623';
const dtSource='https://jp.finalfantasyxiv.com/lodestone/character/19859416/blog/5712845/';
const presets=[
 {id:'master-xii',kind:'craft',level:100,patch:'7.4',zh:'7.4 · 秘籍第十二卷 · 100级四星配方门槛',en:'7.4 · Master XII · Lv.100 four-star entry requirements',targets:{CMS:5620,CRL:5080},type:'entry',source:'https://na.finalfantasyxiv.com/lodestone/playguide/db/recipe/d006da7b4e7/',note:'此处为对应四星配方的制作条件；CP及HQ率取决于技能流程、初始品质与消耗品。',note_en:'These are entry requirements for the selected four-star recipe tier. CP and HQ rate depend on actions, starting quality and consumables.'},
 {id:'legendary-70',kind:'gather',jobs:['MIN','BTN'],level:100,patch:'7.0',zh:'7.0 · 传说采集点 · 最低鉴别力',en:'7.0 · Legendary nodes · minimum Perception',targets:{PCP:4480},type:'entry',source:gatheringSource},
 {id:'legendary-71',kind:'gather',jobs:['MIN','BTN'],level:100,patch:'7.1',zh:'7.1 · 传说采集点 · 最低鉴别力',en:'7.1 · Legendary nodes · minimum Perception',targets:{PCP:4540},type:'entry',source:gatheringSource},
 {id:'legendary-72',kind:'gather',jobs:['MIN','BTN'],level:100,patch:'7.2',zh:'7.2 · 传说采集点 · 最低鉴别力',en:'7.2 · Legendary nodes · minimum Perception',targets:{PCP:4740},type:'entry',source:gatheringSource},
 {id:'legendary-73',kind:'gather',jobs:['MIN','BTN'],level:100,patch:'7.3',zh:'7.3 · 传说采集点 · 最低鉴别力',en:'7.3 · Legendary nodes · minimum Perception',targets:{PCP:4960},type:'entry',source:gatheringSource},
 {id:'legendary-74',kind:'gather',jobs:['MIN','BTN'],level:100,patch:'7.4',zh:'7.4 · 传说采集点 · 最低鉴别力',en:'7.4 · Legendary nodes · minimum Perception',targets:{PCP:5090},type:'entry',source:gatheringSource},
 {id:'legendary-74-yield',kind:'gather',jobs:['MIN','BTN'],level:100,patch:'7.4',zh:'7.4 · 采集点加成 · 产量＋2／次数＋2',en:'7.4 · Node bonuses · yield +2 / integrity +2',targets:{GTH:5643,PCP:5600,GP:990},type:'bonus',source:gatheringSource,note:'针对对应传说采集点的产量、额外采集次数与优质率加成；采集点需带有相应特质。',note_en:'Yield, integrity and boon bonuses apply on the corresponding legendary nodes when those node traits are present.'},
 {id:'collectable-73',kind:'gather',jobs:['MIN','BTN'],level:100,patch:'7.3',zh:'7.3 · i730收藏品 · 技能收益参考',en:'7.3 · i730 collectables · action breakpoint',targets:{GTH:5173,PCP:5173},type:'bonus',source:gatheringSource,note:'对应i730收藏品的技能收益档位；不套用到普通传说采集点或捕鱼人。',note_en:'This action breakpoint applies to i730 collectables, separately from legendary node bonuses and fishing.'},
 {id:'fish-arr-nepto',kind:'gather',jobs:['FSH'],level:50,patch:'2.4',zh:'2.x · 涅普特龙 · 获得力门槛',en:'2.x · Nepto Dragon · Gathering requirement',targets:{GTH:403},type:'catch',source:'https://na.finalfantasyxiv.com/lodestone/character/365561/blog/1796080/'},
 {id:'fish-shb',kind:'gather',jobs:['FSH'],level:80,patch:'5.55',zh:'5.55 · 暗影之逆焰鱼皇 · 获得力门槛',en:'5.55 · Shadowbringers legendary fish · Gathering',targets:{GTH:2250},type:'catch',source:'https://jp.finalfantasyxiv.com/lodestone/character/17760904/blog/4812519'},
 {id:'fish-ew',kind:'gather',jobs:['FSH'],level:90,patch:'6.55',zh:'6.55 · 晓月之终途鱼皇 · 获得力门槛',en:'6.55 · Endwalker legendary fish · Gathering',targets:{GTH:3300},optional:{PCP:2780},type:'catch',source:ewSource,note:'鉴别力2780为Large尺寸参考门槛，可按需同时满足；普通尺寸不以此作为提竿条件。',note_en:'2780 Perception is a reported large-size threshold and can be added as a separate target; it is not required to land a normal-size fish.'},
 {id:'fish-dt71',kind:'gather',jobs:['FSH'],level:100,patch:'7.1',zh:'7.1 · 鱼王 · 获得力门槛',en:'7.1 · Big fish · Gathering requirement',targets:{GTH:3500},type:'catch',source:gatheringSource},
 {id:'fish-dt72',kind:'gather',jobs:['FSH'],level:100,patch:'7.2',zh:'7.2 · 鱼王 · 获得力门槛',en:'7.2 · Big fish · Gathering requirement',targets:{GTH:4040},type:'catch',source:gatheringSource},
 {id:'fish-dt73',kind:'gather',jobs:['FSH'],level:100,patch:'7.3–7.5',zh:'7.3–7.5 · 鱼王 · 获得力门槛',en:'7.3–7.5 · Big fish · Gathering requirement',targets:{GTH:4450},type:'catch',source:gatheringSource},
 {id:'fish-dt755',kind:'gather',jobs:['FSH'],level:100,patch:'7.55',zh:'7.55 · 金曦之遗辉鱼皇 · 获得力门槛',en:'7.55 · Dawntrail legendary fish · Gathering',targets:{GTH:4570},type:'catch',source:dtSource}
];
export function professionPresets(job,level){return presets.filter(p=>p.kind===professionKind(job)&&(!p.jobs||p.jobs.includes(job))&&p.level<=level).map(p=>structuredClone(p));}
export function normalizeProfession(job,raw={}){
 const kind=professionKind(job);if(!kind)return null;
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('生产采集目标格式无效');
 const profiles=kind==='craft'?['balanced','craftsmanship','control','resource']:['balanced','gathering','perception','resource'];
 const profile=raw.profile??'balanced';if(!profiles.includes(profile))throw Error('生产采集偏好无效');
 if(raw.targets!==undefined&&(!raw.targets||typeof raw.targets!=='object'||Array.isArray(raw.targets)))throw Error('属性目标格式无效');
 const targets={};for(const [key,value]of Object.entries(raw.targets??{})){
  if(!professionKeys(job).includes(key)||typeof value!=='number'||!Number.isInteger(value)||value<0||value>100000)throw Error('生产采集属性目标须为0至100000的整数');
  if(value)targets[key]=value;
 }
 if(raw.sharedJobs!==undefined&&!Array.isArray(raw.sharedJobs))throw Error('共通装备职业格式无效');
 const sharedJobs=[...new Set(raw.sharedJobs??[])];if(sharedJobs.some(j=>professionKind(j)!==kind))throw Error('共通装备须选择同类生产或采集职业');
 return {kind,job,profile,targets,sharedJobs,keys:professionKeys(job)};
}
export function sharedGearAllowed(g,position,config){return !config||['mainhand','offhand'].includes(position)||config.sharedJobs.every(job=>g.jobs.includes(job));}
export function professionAssessment(stats,config){
 if(!config)return null;
 const rows=config.keys.map(stat=>({stat,current:stats[stat]??0,target:config.targets[stat]??null,deficit:Math.max(0,(config.targets[stat]??0)-(stats[stat]??0))}));
 return {...config,rows,hasTargets:Object.keys(config.targets).length>0,met:rows.every(r=>!r.deficit),relativeDeficit:rows.reduce((n,r)=>n+(r.target?r.deficit/r.target:0),0)};
}
export function professionWeights(config,profile=config.profile){
 if(config.kind==='craft')return profile==='craftsmanship'?{CMS:2,CRL:.8,CP:8}:profile==='control'?{CMS:.8,CRL:2,CP:8}:profile==='resource'?{CMS:1,CRL:1,CP:16}:{CMS:1,CRL:1.2,CP:8};
 return profile==='gathering'?{GTH:2,PCP:.8,GP:8}:profile==='perception'?{GTH:.8,PCP:2,GP:8}:profile==='resource'?{GTH:.8,PCP:.8,GP:16}:config.job==='FSH'?{GTH:1,PCP:.4,GP:10}:{GTH:1,PCP:1,GP:8};
}
export function professionScore(stats,config,profile=config.profile){
 const a=professionAssessment(stats,config),weights=professionWeights(config,profile);
 // A one-point deficit outranks preference gains throughout the accepted target range.
 // Once a fisher meets a selected Gathering/Perception line, favor usable GP over surplus.
 const preference=Object.entries(weights).reduce((n,[key,w])=>{const value=stats[key]??0,target=config.targets[key];return n+w*(config.job==='FSH'&&key!=='GP'&&target?Math.min(value,target)+.02*Math.max(0,value-target):value);},0);
 return -a.relativeDeficit*1e12+Math.min(preference,1e6);
}

// Rules use the current CN 7.57 action set, including when level-synced.
export const gradeIL=[15,30,45,70,160,290,420,420,560,560,690,690];
export function allowedGrades(g,index){
 if(index<0||index>=(g.materiaAdvanced&&g.materiaSlot?5:g.materiaSlot))return [];
 return gradeIL.flatMap((il,i)=>g.level>=il&&(![6,8,10,12].includes(i+1)||index<=g.materiaSlot)?[i+1]:[]);
}
export function jobHaste(job,level){
 if(job==='SAM'&&level>=18)return {percent:level>=78?13:10,name:'风花',kind:'maintained'};
 if(job==='VPR'&&level>=20)return {percent:15,name:'疾速',kind:'maintained'};
 if(job==='NIN'&&level>=45)return {percent:15,name:'攻击速度提高',kind:'trait'};
 if(['MNK','PGL'].includes(job))return {percent:level>=76?20:level>=40?15:level>=20?10:5,name:'疾风迅雷',kind:'trait'};
 return {percent:0,name:'',kind:'none'};
}
export function gcd(speed,level,haste=0,base=2.5){return Math.max(0,Math.floor(Math.floor((1000-Math.floor(130*(speed-level.sub)/level.div))*base)*(100-haste)/1000)/100);}
export function speedProfile(c,s,p){const key=['INT','MND'].includes(c.d.jobs[s.job].main)?'SPS':'SKS',haste=jobHaste(s.job,s.effective_level);return {key,...haste,base:gcd(p.stats[key],c.d.levels[s.effective_level]),active:gcd(p.stats[key],c.d.levels[s.effective_level],haste.percent)};}
// Tier boundaries are explicit item-level budgets, not invented item release dates.
// Entry: crafted + normal raid + previous-tier drops; BiS: current raid/tome ceiling.
const tiers=[
 ['巴哈姆特',70,95,'2.0','邂逅'],['巴哈姆特',90,115,'2.2','入侵'],['巴哈姆特',110,135,'2.4','真源'],
 ['亚历山大',180,210,'3.0','启动'],['亚历山大',220,245,'3.2','律动'],['亚历山大',250,275,'3.4','天动'],
 ['欧米茄',320,345,'4.0','德尔塔'],['欧米茄',350,375,'4.2','西格玛'],['欧米茄',380,405,'4.4','阿尔法'],
 ['伊甸',450,475,'5.0','觉醒'],['伊甸',480,505,'5.2','共鸣'],['伊甸',510,535,'5.4','再生'],
 ['万魔殿',580,605,'6.0','边境'],['万魔殿',610,635,'6.2','炼净'],['万魔殿',640,665,'6.4','荒天'],
 ['阿卡狄亚',710,735,'7.0','轻量'],['阿卡狄亚',740,765,'7.2','中量'],['阿卡狄亚',770,795,'7.4','重量']
];
export function encounterProfile(d){
 if(!d)return null;
 const ultimate=d.kind===28||/绝境/.test(d.name),savage=/零式|巴哈姆特大迷宫/.test(d.name);
 if(ultimate)return {type:'ultimate',entry:d.ilvl_sync||null,bis:d.ilvl_sync||null,patch:null,name:d.name};
 const t=savage?tiers.find(t=>d.name.includes(t[0])&&(!t[4]||d.name.includes(t[4]))):null;
 return t?{type:'savage',entry:t[1],progression:t[1]+10,bis:t[2],patch:t[3],name:d.name}:savage?{type:'savage',entry:null,progression:null,bis:null,patch:null,name:d.name}:null;
}
export function stageAllows(g,d,stage){
 const profile=encounterProfile(d);if(!profile||stage==='custom')return true;
 if(profile.type==='ultimate')return !(stage==='progression'&&(g.sources??[]).some(x=>x.kind==='duty'&&x.duty_id===d.id));
 const ceiling=stage==='progression'?profile.progression:profile.bis;
 if(ceiling&&g.level>ceiling)return false;
 // During progression, exclude rewards from this tier, even its lower floors.
 if(stage==='progression'&&profile.entry){
  const sources=(g.sources??[]).flatMap(x=>[x,...(x.duties??[])]);
  if(sources.some(x=>/零式|巴哈姆特大迷宫/.test(x.name??'')&&encounterProfile({...x,kind:5})?.patch===profile.patch))return false;
  const marker=tiers.find(t=>t[3]===profile.patch)?.[4];
  if(/零式/.test(g.source??'')&&(!marker||(g.source??'').includes(marker)))return false;
  if(g.level>profile.entry&&/制作装强化|幻境|深层迷宫/.test(g.source??''))return false;
 }
 return true;
}

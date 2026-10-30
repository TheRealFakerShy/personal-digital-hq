import {gcd,jobHaste} from './combat-rules.js?v=0.9.1';

// Provenance and solver locks are independent. Missing pins migrate v0.4 plans.
export function pinnedPositions(build){return [...new Set(build?.prism?.pinnedPositions??build?.prism?.manualPositions??[])].filter(pos=>build?.entries?.[pos]);}
export function togglePin(build,position){
 if(!build?.entries?.[position])throw Error('此部位尚未装备');
 const pins=new Set(pinnedPositions(build));pins.has(position)?pins.delete(position):pins.add(position);
 return {...build,prism:{...build.prism,pinnedPositions:[...pins]}};
}
export function foodGroup(food){const keys=Object.keys(food.stats??{});return keys.some(k=>['CMS','CRL','CP'].includes(k))?'craft':keys.some(k=>['GTH','PCP','GP'].includes(k))?'gather':keys.some(k=>['CRT','DHT','DET','SKS','SPS','TEN','PIE','STR','DEX','INT','MND'].includes(k))?'combat':'general';}
export function jobFoodGroup(job){return ['CRP','BSM','ARM','GSM','LTW','WVR','ALC','CUL'].includes(job)?'craft':['MIN','BTN','FSH'].includes(job)?'gather':'combat';}
export function speedTarget({mode='active',value,job,level}){
 if(value===''||value===null||value===undefined)return null;
 const n=Number(value),haste=mode==='base'?0:jobHaste(job,level.level??100).percent;
 if(mode==='stat'){
  if(!Number.isInteger(n)||n<level.sub||n>10000)throw Error('速度属性须为不低于当前同步等级基准的整数');
  return {mode,value:n,min:n,max:n,active:gcd(n,level,jobHaste(job,level.level??100).percent),base:gcd(n,level)};
 }
 if(!['active','base'].includes(mode)||!Number.isFinite(n)||n<=0||n>2.5||Math.abs(n*100-Math.round(n*100))>1e-7)throw Error('GCD须为大于0且不高于2.50的两位小数');
 let min=null,max=null;for(let stat=level.sub;stat<=10000;stat++){const g=gcd(stat,level,haste);if(Math.abs(g-n)<.0001){min??=stat;max=stat;}}
 if(min===null)throw Error('此GCD在当前等级与加速状态下没有对应档位');
 return {mode,value:n,min,max,active:gcd(min,level,jobHaste(job,level.level??100).percent),base:gcd(min,level)};
}
export function speedDistance(target,stats,key){if(!target)return 0;return Math.max(target.min-(stats[key]??0),0,(stats[key]??0)-target.max);}


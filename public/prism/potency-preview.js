import {previewJob} from './evercold-prep-data.js?v=0.9.2';
/* Own implementation; formulas referenced, not third-party simulation code.
 * References: xivgear xivmath.ts (caster/physical floor order) and xivconstants.ts
 * (six milestone AP coefficients); Allagan Studies damage/healing equations;
 * Lodestone 34801907/blog/5678232 and /5688437 (lv100 direct player heals).
 * Crit/DH cases use floor-before-uniform-variance model. The expectation below
 * integrates that stated model exactly; it is not a rotation or pet model.
 */
export const AP_COEFFICIENTS=Object.freeze({50:[56,75],60:[91,114],70:[105,125],80:[115,165],90:[156,195],100:[190,237]});
export function attackCoefficients(job, level) {
 if(AP_COEFFICIENTS[level])return AP_COEFFICIENTS[level];
 if(previewJob(job)&&level>90&&level<100){
  return AP_COEFFICIENTS[90].map((low,index)=>Math.round(low+(AP_COEFFICIENTS[100][index]-low)*(level-90)/10));
 }
 return null;
}
const floor=x=>Math.floor(x+1e-9),clamp=x=>Math.max(0,Math.min(1,x));
const number=(x,min,max,name)=>{if(typeof x!=='number'||!Number.isFinite(x)||x<min||x>max)throw Error(name+'无效');return x;};
export function standardTrait(job,level){
 if(job==='BLU')return level>=50?1.5:level>=40?1.4:level>=30?1.3:level>=20?1.2:level>=10?1.1:1;
 if(['THM','CNJ','ACN','BLM','WHM','SCH','AST','SGE','SMN','RDM','PCT'].includes(job))return level>=40?1.3:level>=20?1.1:1;
 if(['ARC','BRD','MCH','DNC'].includes(job))return level>=40?1.2:level>=20?1.1:1;
 return 1;
}
// Integral from zero to x of floor(t) dt. Endpoint at a set of measure zero
// has no effect on the mean; max is for the half-open uniform interval.
function primitive(x){const n=Math.floor(x);return n*(n-1)/2+n*(x-n);}
export function varianceCase(base,spread=.05){
 if(base===0)return{base:0,min:0,max:0,expected:0};
 const low=base*(1-spread),high=base*(1+spread);
 return{base,min:floor(low),max:Math.ceil(high-1e-9)-1,expected:(primitive(high)-primitive(low))/(high-low)};
}
export function outcomeCases(base,critRate,critMultiplier,directRate=0,healing=false){
 const spread=healing?.03:.05;
 const normal=varianceCase(base,spread),critical=varianceCase(floor(base*critMultiplier),spread);
 const direct=varianceCase(floor(base*1.25),spread),critical_direct=varianceCase(floor(floor(base*critMultiplier)*1.25),spread);
 const weights=healing?{normal:1-critRate,critical:critRate}:{normal:(1-critRate)*(1-directRate),critical:critRate*(1-directRate),direct:(1-critRate)*directRate,critical_direct:critRate*directRate};
 const cases=healing?{normal,critical}:{normal,critical,direct,critical_direct};
 const possible=Object.entries(weights).filter(([,w])=>w>0).map(([key])=>cases[key]);
 return{base,expected:Object.entries(weights).reduce((sum,[key,w])=>sum+w*cases[key].expected,0),min:Math.min(...possible.map(x=>x.min)),max:Math.max(...possible.map(x=>x.max)),crit_rate:critRate,crit_multiplier:critMultiplier,direct_rate:healing?0:directRate,cases,weights,variance_percent:spread*100};
}
export function potencyPreview(catalog,scenario,preview,options={}){
 const data=catalog.d??catalog,job=data.jobs?.[scenario.job],level=Number(scenario.effective_level),l=data.levels?.[level],stats=preview.stats??preview;
 const potency=number(options.potency??100,0,10000,'威力');
 const bonus=number(options.mainStatBonus??0,0,1e6,'额外主属性');
 const result={model:'potency-preview-1',level,job:scenario.job,potency,damage:null,healing:null};
 if(!job?.role||!l||scenario.job==='BST')return{...result,reason:'此职业使用生产采集属性规划。'};
 if(scenario.job==='BLU')return{...result,reason:'青魔法师的魔法基本性能补正随技能模型接入，当前可进行装备与同步属性规划。'};
 const coefficients=attackCoefficients(scenario.job,level);
 if(!coefficients)return{...result,reason:'已安装50、60、70、80、90、100级的威力换算系数。'};
 for(const key of [job.main,'CRT','DHT','DET','TEN'])number(stats[key]??0,0,1e7,key);
 const magical=['INT','MND'].includes(job.main),wd=stats[magical?'MDMG':'PDMG']??0;
 if(wd<=0)return{...result,reason:previewJob(scenario.job)?'参考武器未载入。':'选择武器后显示威力预览。'};
 const trait=number(options.trait??standardTrait(previewJob(scenario.job)?.reference??scenario.job,level),.01,10,'职业基础倍率');
 const main=stats[job.main]+bonus,ap=Math.max(0,Math.trunc(coefficients[job.role===1?0:1]*(main-l.main)/l.main)+100);
 const det=1000+floor(140*((stats.DET??l.main)-l.main)/l.div)+(options.autoDirect?floor(140*((stats.DHT??l.sub)-l.sub)/l.div):0);
 const ten=job.role===1?1000+floor(112*((stats.TEN??l.sub)-l.sub)/l.div):1000;
 const weapon=floor(l.main*job.modifiers[job.main]/1000+wd);
 const cr=clamp(floor(200*((stats.CRT??l.sub)-l.sub)/l.div+50)/1000);
 const cm=(1400+floor(200*((stats.CRT??l.sub)-l.sub)/l.div))/1000;
 const dh=clamp(floor(550*((stats.DHT??l.sub)-l.sub)/l.div)/1000);
 let base;if(magical){const apDet=floor(ap*det/1000);base=floor(apDet*floor(weapon*potency/100)/100);base=floor(base*ten/1000);}
 else{base=floor(potency*ap/100);base=floor(base*det/1000);base=floor(base*ten/1000);base=floor(base*weapon/100);}
 base=potency?Math.max(1,floor(base*trait)+(potency<100?1:0)):0;
 const multipliers=options.damageMultipliers??[];
 if(!Array.isArray(multipliers)||multipliers.length>8)throw Error('技能倍率无效');
 for(const multiplier of multipliers)base=floor(base*number(multiplier,.01,10,'技能倍率'));
 result.damage=outcomeCases(base,options.noCrit?0:options.autoCrit?1:cr,cm,options.noDirect?0:options.autoDirect?1:dh);
 const hits=number(options.hits??1,1,20,'攻击段数');if(!Number.isInteger(hits))throw Error('攻击段数无效');
 if(hits>1){const perHit=result.damage;result.damage={...perHit,base:perHit.base*hits,expected:perHit.expected*hits,min:perHit.min*hits,max:perHit.max*hits,per_hit:perHit,hits};}
 result.damage_multipliers=multipliers;
 result.factors={main_stat:main,ap,weapon,det,ten,trait,formula:magical?'caster':'physical'};
 if(level===100&&job.role===4){
  // Healing has its own main-stat scalar. Do not reuse damage f(AP).
  const hmp=Math.max(0,floor(207*((stats.MND+bonus)-440)/508)+100);
  const hwd=floor(l.main*job.modifiers.MND/1000+(stats.MDMG??0));
  let heal=floor(potency*hmp*det/100000);heal=floor(heal*ten/1000);heal=floor(heal*hwd/100);heal=floor(heal*trait);
  result.healing=outcomeCases(potency?Math.max(1,heal):0,cr,cm,0,true);
  result.healing.factors={hmp,weapon:hwd,det,ten,trait};
 }
 return result;
}


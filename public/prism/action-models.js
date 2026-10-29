import {actionTraits} from './action-traits.js?v=0.6.1';
// Explicitly reviewed direct-hit profiles. Descriptions come from the pinned 7.57
// sheets. Generic extraction only accepts the direct-attack potency field.
const profiles={
 7487:{level:94,potency:680,autoCrit:true,multipliers:[1.13],note:'必定暴击；计入常驻风月 ×1.13。需要3种闪；未计团队限时增伤。',en:'Guaranteed critical hit, with maintained Fugetsu ×1.13. Requires three Sen. Temporary buffs are excluded.'},
 36966:{level:100,potency:1100,autoCrit:true,multipliers:[1.13],note:'必定暴击；计入常驻风月 ×1.13。需要天道及3种闪；未计团队限时增伤。',en:'Guaranteed critical hit, with maintained Fugetsu ×1.13. Requires Tendo and three Sen. Temporary buffs are excluded.'},
 25871:{level:100,potency:270},
 15989:{level:100,potency:220,multipliers:[1.05],note:'计入双步舞两步成功后的5%增伤；未计其他舞伴与爆发增益。',en:'Includes the 5% bonus from a two-step Standard Finish. Other dance and burst buffs are excluded.'},
 16495:{level:100,potency:220,note:'不含战歌、猛者强击及团队增益。',en:'Excludes songs, Raging Strikes and party buffs.'},
 7411:{level:100,potency:220},
 36963:{level:92,potency:240,multipliers:[1.13],note:'计入常驻风月 ×1.13。',en:'Includes maintained Fugetsu ×1.13.'},
 75:{level:100,potency:230},
 24312:{level:100,potency:380},
 25865:{level:100,potency:320},
 37004:{level:100,potency:360},
 3579:{level:100,potency:400},
 34650:{level:100,potency:490},
 24373:{level:100,potency:420,multipliers:[1.1],note:'目标附有死亡之影，伤害 ×1.10。',en:'Target has Death’s Design: damage ×1.10.'},
 16492:{level:76,potency:1300,multipliers:[1.3],note:'生杀予夺 ×1.30；固定1.50秒复唱。未计其他限时增伤。',en:'Kassatsu ×1.30; fixed 1.50s recast. Other temporary damage buffs are excluded.',recast:1.5},
 2240:{level:94,potency:300,note:'94级威力特性；未计其他限时增伤。',en:'Level 94 potency trait. Other temporary damage buffs are excluded.'},
 119:{level:1,max:17,potency:140},
 127:{level:18,max:53,potency:190},
 3568:{level:54,max:63,potency:220},
 7431:{level:64,max:71,potency:260},
 16533:{level:72,max:81,potency:290},
 25859:{level:94,potency:350},
 9:{level:94,potency:220},
 31:{level:94,potency:240,multipliers:[1.1],note:'计入常驻战场风暴 ×1.10。',en:'Includes maintained Surging Tempest ×1.10.'},
 3617:{level:94,potency:300,multipliers:[1.1],note:'计入常驻暗黑 ×1.10。',en:'Includes maintained Darkside ×1.10.'},
 16137:{level:94,potency:300},
 7477:{level:66,max:91,potency:200,multipliers:[1.13],buffLevel:78,lowMultiplier:1.1,buffMin:4,note:'计入当前等级的风月增伤；不含团队限时增益。',en:'Includes level-appropriate Fugetsu. Other damage buffs are excluded.'},
 34606:{level:74,potency:200,multipliers:[1.1],note:'基础咬噬尖齿，未触发咬噬锐牙强化；计入常驻猛袭 ×1.10。',en:'Base Steel Fangs, without Honed Steel potency enhancement. Includes maintained Hunter’s Instinct ×1.10.'},
 3577:{level:60,potency:300,blm:true,note:'计入星极火III ×1.80与按等级变化的天语；不含限时增益。',en:'Includes Astral Fire III ×1.80 and level-appropriate Enochian. Temporary damage buffs are excluded.'}
};
function reviewedOptions(action,job,level){
 const p=profiles[action.id];if(!p||level<p.level||p.max&&level>p.max)return null;
 let multipliers=[...(p.multipliers??[])];if(p.buffMin&&level<p.buffMin)multipliers=[];else if(p.buffLevel&&level<p.buffLevel)multipliers=[p.lowMultiplier];
 if(p.blm)multipliers=[1.8,level>=96?1.27:level>=86?1.22:level>=78?1.15:level>=70?1.1:1.05];
 return {potency:p.potency,damageMultipliers:multipliers,autoCrit:p.autoCrit??false,actionId:action.id,note:p.note??'技能基础直接伤害；不含限时增伤。',note_en:p.en??'Base direct damage; temporary damage buffs are excluded.',recast:p.recast??(action.gcd?null:0)};
}

const jobIds={GLA:1,PGL:2,MRD:3,LNC:4,ARC:5,CNJ:6,THM:7,PLD:19,MNK:20,WAR:21,DRG:22,BRD:23,WHM:24,BLM:25,ACN:26,SMN:27,SCH:28,ROG:29,NIN:30,MCH:31,DRK:32,AST:33,SAM:34,RDM:35,BLU:36,GNB:37,DNC:38,RPR:39,SGE:40,VPR:41,PCT:42};
function maintained(job,level){return job==='SAM'&&level>=4?[level>=78?1.13:1.1]:job==='WAR'&&level>=50||job==='DRK'&&level>=30||job==='RPR'&&level>=10||job==='VPR'&&level>=20?[1.1]:job==='DNC'&&level>=15?[1.05]:[];}
export function actionVariants(action,job,level){
 if(['BLU','BST'].includes(job))return [];
 if(action.level>level)return [];
 const reviewed=reviewedOptions(action,job,level),text=(action.description??'').replaceAll('**','');
 if(!text)return reviewed?[{key:'base',label:'已核验条件',en:'Reviewed conditions',...reviewed}]:[];
 if(job==='MCH'&&action.id===2878&&level>=78)return Array.from({length:6},(_,i)=>({key:i===5?'base':'hits-'+(i+1),label:'野火 · 命中'+(i+1)+'次战技',en:'Wildfire · '+(i+1)+' weaponskills',potency:240*(i+1),noCrit:true,noDirect:true,actionId:action.id,damageMultipliers:[],note:'按命中战技次数结算；野火不能暴击或直击。',note_en:'Damage scales with weaponskills landed. Wildfire cannot crit or direct hit.'}));
 // Pets, channels and percentage/current-HP attacks use different damage models.
 if(/命令|分身|召唤.*并命|令.*兽|宝石兽|龙神.*发动|持续施放|持续咏唱|自身.*体力|目标.*体力/.test(text.split('追加效果')[0])&& !/恢复自身体力/.test(text.split('追加效果')[0]))return [];
 const first=text.split('\n').find(line=>/攻击.*威力[：:]\d+/.test(line));
 const baseMatch=first?.match(/威力[：:](\d+)(?![～~\d])/);
 if(!baseMatch)return reviewed?[{key:'base',label:'已核验条件',en:'Reviewed conditions',...reviewed}]:[];
 const timeline=actionTraits[jobIds[job]]?.[action.name]??[],current=timeline.filter(([lv])=>lv<=level).at(-1),latest=timeline.at(-1);
 // An earlier trait gives an exact base value, but does not identify old combo bonuses.
 if(latest&&level<latest[0]&&!current&&!reviewed)return [];
 const potency=level>=100?Number(baseMatch[1]):current?.[1]??Number(baseMatch[1]),older=latest&&level<latest[0];
 const hits=Number(first.match(/连续(\d+)次/)?.[1]??1),autoCrit=/该技能必定暴击/.test(text),autoDirect=/该技能必定暴击并且直击|该技能必定直击/.test(text);
 const multipliers=reviewed?.damageMultipliers??maintained(job,level);
 const note='按所选条件计算直接伤害；持续伤害另计。',en='Direct damage under the selected conditions; damage over time is separate.';
 const base={potency:reviewed?.potency??potency,hits,autoCrit:reviewed?.autoCrit??autoCrit,autoDirect,damageMultipliers:multipliers,actionId:action.id,recast:action.recast,fixedRecast:/不受.*(?:技速|咏速|技能速度|咏唱速度)/.test(text),note:reviewed?.note??note,note_en:reviewed?.note_en??en};
 // Three Astral Fire stacks are an explicit condition, including the level's Enochian.
 if(job==='BLM'&&/火属性/.test(first)){base.damageMultipliers=[level>=35?1.8:level>=20?1.6:1.4,...(level>=56?[level>=96?1.27:level>=86?1.22:level>=78?1.15:level>=70?1.1:1.05]:[])];base.note='星极火最大档数；计入当前等级天语。';base.note_en='Maximum Astral Fire stacks with level-appropriate Enochian.';}
 else if(job==='BLM'&&level>=56)base.damageMultipliers=[level>=96?1.27:level>=86?1.22:level>=78?1.15:level>=70?1.1:1.05];
 if(job==='NIN'&&[16491,16492].includes(action.id))base.damageMultipliers=[1.3];
 const variants=[{...base,key:'base',label:reviewed?'已核验条件':'基础直接伤害',en:reviewed?'Reviewed conditions':'Base direct damage'}];
 if(!older)for(const m of text.matchAll(/([^\n　：:]+?)威力[：:](\d+)(?![～~\d])/g)){
  const label=m[1].trim();if(!/连击中|背面攻击|侧面攻击|状态中|效果提高中/.test(label)||/持续伤害|恢复/.test(label))continue;
  const value=Number(m[2]);if(value===base.potency)continue;
  const key='condition-'+variants.length;
  variants.push({...base,potency:value,key,label:label.replace(/的$/,''),en:label.includes('连击')?(label.includes('背面')?'Combo + rear positional':label.includes('侧面')?'Combo + flank positional':'Combo'):label.includes('背面')?'Rear positional':label.includes('侧面')?'Flank positional':'Enhanced potency ('+value+')'});
 }
 if(job==='MCH'&&level>=10&&action.category===3&&!autoDirect)for(const v of [...variants])variants.push({...v,key:v.key+'-reassemble',label:v.label+' · 整备',en:v.en+' · Reassemble',autoCrit:true,autoDirect:true});
 if(job==='WAR'&&level>=70&&[49,3549].includes(action.id))variants.push({...base,key:'inner-release',label:'原初的解放',en:'Inner Release',autoCrit:true,autoDirect:true});
 if(job==='MNK'&&[53,36945].includes(action.id))for(const v of [...variants])variants.push({...v,key:v.key+'-opo',label:v.label+' · 魔猿身形',en:v.en+' · Opo-opo Form',autoCrit:true});
 return variants;
}
export function actionOptions(action,job,level,variant='base'){return actionVariants(action,job,level).find(v=>v.key===variant)??null;}


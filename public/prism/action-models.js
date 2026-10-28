// Explicitly reviewed direct-hit profiles. Descriptions come from the pinned 7.57
// sheets. We do not parse potency from arbitrary tooltip numbers.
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
export function actionOptions(action,job,level){
 const p=profiles[action.id];if(!p||level<p.level||p.max&&level>p.max)return null;
 let multipliers=[...(p.multipliers??[])];if(p.buffMin&&level<p.buffMin)multipliers=[];else if(p.buffLevel&&level<p.buffLevel)multipliers=[p.lowMultiplier];
 if(p.blm)multipliers=[1.8,level>=96?1.27:level>=86?1.22:level>=78?1.15:level>=70?1.1:1.05];
 return {potency:p.potency,damageMultipliers:multipliers,autoCrit:p.autoCrit??false,actionId:action.id,note:p.note??'技能基础直接伤害；不含限时增伤。',note_en:p.en??'Base direct damage; temporary damage buffs are excluded.',recast:p.recast??(action.gcd?null:0)};
}

import {jobScore,jobModel} from './job-models.js?v=0.9.2';
import {potencyPreview} from './potency-preview.js?v=0.9.2';
// Reuse the same model as recommendation. Hypothetical points are applied
// after food, without claiming that any particular socket can provide them.
export function statAnalysis(c,s,p,points=36){
 if(!c.d.jobs[s.job]?.role||!(p.items.mainhand||p.reference_weapon))return null;
 const l=c.d.levels[s.effective_level],score=jobScore(c,s,p),hit=potencyPreview(c,s,p,{potency:100}).damage?.expected??null;
 if(!score)return null;
 const coefficient=(key,n)=>Math.floor(n*(p.stats[key]-(key==='DET'?l.main:l.sub))/l.div);
 const next=(key,n)=>{const current=coefficient(key,n);return Math.max(1,Math.ceil((current+1)*l.div/n+(key==='DET'?l.main:l.sub))-p.stats[key]);};
 const gains=['DET','DHT'].map(key=>{const q={...p,stats:{...p.stats,[key]:p.stats[key]+points},effects:{...p.effects}};if(key==='DHT')q.effects.direct_rate=Math.max(0,Math.min(1,Math.floor(550*(q.stats.DHT-l.sub)/l.div)/1000));const changed=jobScore(c,s,q),direct=potencyPreview(c,s,q,{potency:100}).damage?.expected??null;return{stat:key,points,score_gain:100*(changed/score-1),hit_gain:hit&&direct?100*(direct/hit-1):null};});
 return {priorities:statPriorities(c,s,p,points),score,normal_hit:hit,points,gains,det_multiplier:(1000+coefficient('DET',140))/1000,direct_rate:p.effects.direct_rate,guaranteed_dh_add:coefficient('DHT',140)/1000,next_det:next('DET',140),next_dh:next('DHT',550),next_guaranteed_dh:next('DHT',140)};
}

export function statPriorities(c,s,p,points=36){
 const j=c.d.jobs[s.job];if(!j.role||!(p.items.mainhand||p.reference_weapon))return null;
 const l=c.d.levels[s.effective_level],base=jobScore(c,s,p),original=potencyPreview(c,s,p,{potency:100});if(!base)return null;
 const keys=['CRT','DET','DHT',['MND','INT'].includes(j.main)?'SPS':'SKS',...(j.role===1?['TEN']:[])];
 const rows=keys.map(stat=>{const q={...p,stats:{...p.stats,[stat]:p.stats[stat]+points},effects:{...p.effects}};
 q.effects.crit_rate=Math.max(0,Math.min(1,(Math.floor(200*(q.stats.CRT-l.sub)/l.div)+50)/1000));q.effects.crit_multiplier=(Math.floor(200*(q.stats.CRT-l.sub)/l.div)+1400)/1000;q.effects.direct_rate=Math.max(0,Math.min(1,Math.floor(550*(q.stats.DHT-l.sub)/l.div)/1000));
 const hit=potencyPreview(c,s,q,{potency:100}),change=(a,b)=>a&&b?100*(b/a-1):null;
 return {stat,points,score_gain:100*(jobScore(c,s,q)/base-1),hit_gain:change(original.damage?.expected,hit.damage?.expected),heal_gain:change(original.healing?.expected,hit.healing?.expected)};}).sort((a,b)=>b.score_gain-a.score_gain);
 const model=jobModel(s.job,s.effective_level),total=model.rows.reduce((n,r)=>n+r[0]*r[1],0),share=predicate=>total?100*model.rows.filter(predicate).reduce((n,r)=>n+r[0]*r[1],0)/total:0;
 return {job:s.job,level:s.effective_level,points,rows,healer:j.role===4,mix:{speed:share(r=>r[2]==='gcd'),dot:share(r=>r[2]==='dot'),autoCrit:share(r=>r[3]===1),autoDirect:share(r=>r[4]===1),noCritDirect:share(r=>r[3]==='never'&&r[4]==='never')}};
}

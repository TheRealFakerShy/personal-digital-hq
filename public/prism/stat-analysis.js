import {jobScore} from './job-models.js?v=0.7.0';
import {potencyPreview} from './potency-preview.js?v=0.7.0';
// Reuse the same model as recommendation. Hypothetical points are applied
// after food, without claiming that any particular socket can provide them.
export function statAnalysis(c,s,p,points=36){
 if(!c.d.jobs[s.job]?.role||!p.items.mainhand)return null;
 const l=c.d.levels[s.effective_level],score=jobScore(c,s,p),hit=potencyPreview(c,s,p,{potency:100}).damage?.expected??null;
 if(!score)return null;
 const coefficient=(key,n)=>Math.floor(n*(p.stats[key]-(key==='DET'?l.main:l.sub))/l.div);
 const next=(key,n)=>{const current=coefficient(key,n);return Math.max(1,Math.ceil((current+1)*l.div/n+(key==='DET'?l.main:l.sub))-p.stats[key]);};
 const gains=['DET','DHT'].map(key=>{const q={...p,stats:{...p.stats,[key]:p.stats[key]+points},effects:{...p.effects}};if(key==='DHT')q.effects.direct_rate=Math.max(0,Math.min(1,Math.floor(550*(q.stats.DHT-l.sub)/l.div)/1000));const changed=jobScore(c,s,q),direct=potencyPreview(c,s,q,{potency:100}).damage?.expected??null;return{stat:key,points,score_gain:100*(changed/score-1),hit_gain:hit&&direct?100*(direct/hit-1):null};});
 return {score,normal_hit:hit,points,gains,det_multiplier:(1000+coefficient('DET',140))/1000,direct_rate:p.effects.direct_rate,guaranteed_dh_add:coefficient('DHT',140)/1000,next_det:next('DET',140),next_dh:next('DHT',550),next_guaranteed_dh:next('DHT',140)};
}

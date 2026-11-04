import {previewJob} from './evercold-prep-data.js?v=0.9.2';
import {attackCoefficients} from './potency-preview.js?v=0.9.2';
import {jobHaste,gcd} from './combat-rules.js?v=0.9.1';
// Reference action baskets, NOT an event/rotation simulator. Entries are
// [potency, count per reference window, timing, crit rule, direct rule, unlock].
// Timing: gcd = speed-scaled throughput; fixed = cooldown/resource/fixed recast;
// dot = fixed number of ticks with speed's DoT multiplier. Counts are modelling
// assumptions and are inspectable in the model panel and docs/PRISM_V06.md.
const baskets={
 MCH:[[320,16,'gcd'],[260,20,'fixed',0,0,35],[660,4,'gcd',0,0,58],[660,2,'gcd',1,1,58],[660,3,'gcd',0,0,76],[660,2,'gcd',0,0,90],[660,2,'fixed',0,0,96],[900,1,'fixed',1,1,100],[180,24,'fixed',0,0,15],[240,12,'fixed','never','never',45]],
 NIN:[[400,32,'gcd'],[740,4,'fixed',0,0,35],[1690,2,'fixed',0,0,76],[580,2,'fixed',0,0,45],[700,4,'fixed',0,0,90],[550,8,'fixed',0,0,68],[540,2,'fixed',0,0,56]],
 SMN:[[400,4,'gcd'],[280,8,'fixed',0,0,72],[620,4,'fixed',0,0,72],[340,8,'gcd',0,0,72],[560,4,'fixed',0,0,86],[520,2,'fixed',0,0,86],[600,12,'gcd',0,0,58],[800,6,'fixed',0,0,90],[700,8,'fixed',0,0,70]],
 WAR:[[420,24,'gcd'],[580,12,'gcd',1,1,70],[700,2,'gcd',1,1,80],[720,2,'fixed',1,1,90],[800,2,'fixed',1,1,100],[420,4,'fixed',0,0,64]],
 SAM:[[390,28,'gcd'],[1100,6,'gcd',1,0,100],[1000,4,'fixed',1,0,90],[250,12,'fixed',0,0,52],[50,40,'dot',0,0,30]],
 MNK:[[400,30,'gcd'],[460,10,'gcd',1,0,1],[1500,2,'fixed',0,0,90],[600,2,'fixed',0,0,60],[400,10,'fixed',0,0,54]],
 DRG:[[420,38,'gcd'],[200,12,'fixed',0,0,30],[440,6,'fixed',0,0,90],[60,40,'dot',0,0,50]],
 RPR:[[480,28,'gcd'],[580,16,'fixed',0,0,80],[1100,2,'fixed',0,0,90],[700,6,'fixed',0,0,70]],
 VPR:[[450,36,'gcd'],[680,20,'fixed',0,0,80],[280,12,'fixed',0,0,55]],
 PLD:[[450,34,'gcd'],[900,8,'fixed',0,0,80],[450,4,'fixed',0,0,18]],
 DRK:[[400,34,'gcd'],[600,6,'fixed',0,0,62],[460,10,'fixed',0,0,40],[700,6,'fixed',0,0,90]],
 GNB:[[450,36,'gcd'],[260,12,'fixed',0,0,70],[800,2,'fixed',0,0,80],[60,40,'dot',0,0,54]],
 BRD:[[220,40,'gcd'],[600,8,'fixed',0,0,52],[55,80,'dot',0,0,30]],
 DNC:[[320,30,'gcd'],[850,4,'fixed',0,0,15],[1300,1,'fixed',0,0,70],[600,2,'fixed',1,1,90],[540,8,'fixed',0,0,76],[220,10,'fixed',0,0,30]],
 BLM:[[600,40,'gcd'],[85,40,'dot',0,0,6]],
 RDM:[[440,32,'gcd'],[420,6,'fixed',0,0,56],[480,12,'fixed',0,0,1],[750,6,'gcd',0,0,80]],
 PCT:[[650,26,'gcd'],[580,6,'fixed',1,1,50],[900,10,'fixed',0,0,30]],
 WHM:[[350,34,'gcd'],[1400,3,'fixed',0,0,74],[85,40,'dot',0,0,4]],
 SCH:[[320,42,'gcd'],[85,40,'dot',0,0,2],[100,6,'fixed',0,0,45]],
 AST:[[270,42,'gcd'],[70,40,'dot',0,0,4],[600,2,'fixed',0,0,92]],
 SGE:[[380,40,'gcd'],[90,40,'dot',0,0,30],[600,4,'fixed',0,0,92]],
 BLU:[[300,32,'gcd'],[600,12,'fixed']],
};
export function jobModel(job,level){const rows=(previewJob(job)?[]:baskets[job]??[[300,40,'gcd']]).filter(r=>level>=(r[5]??1));return {id:'action-basket-1',job,level,rows,window:120};}
export function jobScore(c,s,p){
 const j=c.d.jobs[s.job],l=c.d.levels[s.effective_level],st=p.stats,e=p.effects,model=jobModel(s.job,s.effective_level),key=['INT','MND'].includes(j.main)?'SPS':'SKS';
 const det=(1000+Math.floor(140*(st.DET-l.main)/l.div))/1000,autoDh=Math.floor(140*(st.DHT-l.sub)/l.div)/1000,ten=j.role===1?(1000+Math.floor(112*(st.TEN-l.sub)/l.div))/1000:1;
 const normal=(1+e.crit_rate*(e.crit_multiplier-1))*(1+.25*e.direct_rate),period=gcd(st[key],l,jobHaste(s.job,s.effective_level).percent),base=gcd(l.sub,l,jobHaste(s.job,s.effective_level).percent),dot=(1000+Math.floor(130*(st[key]-l.sub)/l.div))/1000;
 let total=0,weight=0;for(const[potency,count,timing,crit,direct]of model.rows){const w=potency*count;weight+=w;const critical=crit==='never'?1:crit?e.crit_multiplier:1+e.crit_rate*(e.crit_multiplier-1),dh=direct==='never'?1:direct?1.25:1+.25*e.direct_rate;total+=w*(direct&&direct!=='never'?det+autoDh:det)*critical*dh*(timing==='gcd'?base/Math.max(.1,period):timing==='dot'?dot:1);}
 const wd=st[['INT','MND'].includes(j.main)?'MDMG':'PDMG']??0,coefficient=attackCoefficients(s.job,s.effective_level)?.[j.role===1?0:1]??(j.role===1?190:237),ap=Math.max(0,Math.trunc(coefficient*(st[j.main]-l.main)/l.main)+100),weapon=Math.floor(l.main*j.modifiers[j.main]/1000)+wd;
 return Math.max(1,ap)*weapon*ten*(weight?total/weight:det*normal);
}

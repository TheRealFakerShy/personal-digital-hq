export type SlingSetup={mission:0|1|2;angle:number;power:number;assist:boolean};
export type SlingPoint={x:number;y:number};
export type SlingPlanet=SlingPoint&{radius:number;mu:number;colour:string};
export type SlingFrame=SlingPoint&{t:number;vx:number;vy:number;gate:number};
export type SlingFlight={setup:SlingSetup;frames:SlingFrame[];outcome:"delivered"|"collision"|"escaped"|"timeout";time:number;score:number;events:{t:number;gate:number}[];energyDrift:number};
export const defaultSling:SlingSetup={mission:0,angle:-16,power:130,assist:true};
export const slingMissionNames={en:["A little moonlight","The amber bend","Between two worlds"],zh:["一弯月光","琥珀弯道","双星之间"]};
export const slingReferences:SlingSetup[]=[{mission:0,angle:-16,power:130,assist:true},{mission:1,angle:-23,power:145,assist:true},{mission:2,angle:-22,power:140,assist:true}];
const start:SlingPoint={x:82,y:450};
const planetSets:SlingPlanet[][]=[
  [{x:470,y:250,radius:44,mu:180000,colour:"#75d9d4"}],
  [{x:440,y:225,radius:52,mu:230000,colour:"#ffbc77"},{x:720,y:440,radius:30,mu:80000,colour:"#e38dc4"}],
  [{x:405,y:190,radius:40,mu:160000,colour:"#a7a6ff"},{x:610,y:425,radius:46,mu:200000,colour:"#85d4a6"}],
];
export const slingDt=1/120,slingDuration=14,slingGateRadius=25,slingStorageKey="ljl-gravity-sling-v1";
export function validSling(value:unknown):value is SlingSetup{if(!value||typeof value!=="object")return false;const s=value as SlingSetup;return Number.isInteger(s.mission)&&s.mission>=0&&s.mission<=2&&Number.isInteger(s.angle)&&s.angle>=-70&&s.angle<=15&&Number.isInteger(s.power)&&s.power>=60&&s.power<=180&&typeof s.assist==="boolean";}
export function slingAcceleration(p:SlingPoint,planets:SlingPlanet[]){let x=0,y=0;for(const q of planets){const dx=q.x-p.x,dy=q.y-p.y,d2=dx*dx+dy*dy+144,f=q.mu/Math.pow(d2,1.5);x+=dx*f;y+=dy*f;}return {x,y};}
export function slingEnergy(p:SlingFrame,planets:SlingPlanet[]){return .5*(p.vx*p.vx+p.vy*p.vy)-planets.reduce((n,q)=>n+q.mu/Math.sqrt((q.x-p.x)**2+(q.y-p.y)**2+144),0);}
export function slingStep(p:SlingFrame,planets:SlingPlanet[]):SlingFrame{const a=slingAcceleration(p,planets),x=p.x+p.vx*slingDt+.5*a.x*slingDt**2,y=p.y+p.vy*slingDt+.5*a.y*slingDt**2,b=slingAcceleration({x,y},planets);return {x,y,t:p.t+slingDt,vx:p.vx+.5*(a.x+b.x)*slingDt,vy:p.vy+.5*(a.y+b.y)*slingDt,gate:p.gate};}
function initial(s:SlingSetup):SlingFrame{const angle=s.angle*Math.PI/180;return {...start,t:0,vx:s.power*Math.cos(angle),vy:s.power*Math.sin(angle),gate:0};}
// Earliest entry into a circle, including a segment that begins inside it.
export function slingCircleEntry(a:SlingPoint,b:SlingPoint,c:SlingPoint,r:number):number|null{const x=a.x-c.x,y=a.y-c.y,dx=b.x-a.x,dy=b.y-a.y,C=x*x+y*y-r*r;if(C<=0)return 0;const A=dx*dx+dy*dy;if(A===0)return null;const B=2*(x*dx+y*dy),D=B*B-4*A*C;if(D<0)return null;const t=(-B-Math.sqrt(D))/(2*A);return t>=0&&t<=1?t:null;}
export function slingMission(index:0|1|2){const planets=planetSets[index],reference=slingReferences[index];let p=initial(reference);const gates:SlingPoint[]=[];for(let i=1;i<=720;i++){p=slingStep(p,planets);if([210,420,630].includes(i))gates.push({x:p.x,y:p.y});}return {start:{...start},planets,gates};}
export function simulateSling(setup:SlingSetup):SlingFlight{
  if(!validSling(setup))throw Error("invalid-flight");const s={mission:setup.mission,angle:setup.angle,power:setup.power,assist:setup.assist},mission=slingMission(s.mission),frames=[initial(s)],events:{t:number;gate:number}[]=[];let outcome:SlingFlight["outcome"]="timeout",drift=0;const e0=slingEnergy(frames[0],mission.planets);
  for(let i=0;i<Math.round(slingDuration/slingDt);i++){
    const a=frames.at(-1)!,b=slingStep(a,mission.planets);drift=Math.max(drift,Math.abs(slingEnergy(b,mission.planets)-e0)/Math.max(1,Math.abs(e0)));
    let stop=1,reason:SlingFlight["outcome"]|null=null;for(const q of mission.planets){const hit=slingCircleEntry(a,b,q,q.radius+5);if(hit!==null&&hit<=stop){stop=hit;reason="collision";}}
    if(b.x<5||b.x>955||b.y<5||b.y>595){const bounds=[b.x<5?(5-a.x)/(b.x-a.x):b.x>955?(955-a.x)/(b.x-a.x):1,b.y<5?(5-a.y)/(b.y-a.y):b.y>595?(595-a.y)/(b.y-a.y):1],exit=Math.max(0,Math.min(...bounds));if(exit<stop){stop=exit;reason="escaped";}}
    while(b.gate<mission.gates.length){const hit=slingCircleEntry(a,b,mission.gates[b.gate],slingGateRadius);if(hit===null||hit>stop)break;b.gate++;events.push({t:a.t+hit*slingDt,gate:b.gate});if(b.gate===mission.gates.length){stop=hit;reason="delivered";break;}}
    if(reason){frames.push({x:a.x+(b.x-a.x)*stop,y:a.y+(b.y-a.y)*stop,t:a.t+slingDt*stop,vx:a.vx+(b.vx-a.vx)*stop,vy:a.vy+(b.vy-a.vy)*stop,gate:b.gate});outcome=reason;break;}frames.push(b);
  }
  const time=frames.at(-1)!.t;return {setup:s,frames,outcome,time,score:outcome==="delivered"?Math.max(0,Math.round(10000-time*160-s.power*5)):0,events,energyDrift:drift};
}
export function slingAt(f:SlingFlight,time:number):SlingFrame{const t=Math.max(0,Math.min(f.time,time)),i=Math.min(f.frames.length-2,Math.floor(t/slingDt)),a=f.frames[Math.max(0,i)],b=f.frames[Math.min(f.frames.length-1,i+1)],k=b.t>a.t?Math.max(0,Math.min(1,(t-a.t)/(b.t-a.t))):0;return {t,x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,vx:a.vx+(b.vx-a.vx)*k,vy:a.vy+(b.vy-a.vy)*k,gate:f.events.filter(e=>e.t<=t+1e-9).length};}
export function slingPath(f:SlingFlight,time=f.time){const points=f.frames.filter((p,i)=>(i%4===0||i===f.frames.length-1)&&p.t<=time),last=slingAt(f,time);return [...points,last].map((p,i)=>`${i?"L":"M"}${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(" ");}
export function slingHash(s:SlingSetup){return "#flight="+encodeURIComponent(JSON.stringify({v:1,...s}));}
export function readSlingHash(hash:string):SlingSetup|null{if(!hash.startsWith("#flight=")||hash.length>400)return null;try{const s=JSON.parse(decodeURIComponent(hash.slice(8)));return s.v===1&&validSling(s)?{mission:s.mission,angle:s.angle,power:s.power,assist:s.assist}:null;}catch{return null;}}
export type SlingRecord={setup:SlingSetup;score:number;time:number};
export function slingRecordKey(s:SlingSetup){return `${s.mission}:${s.assist?"preview":"solo"}`;}
export function readSlingRecords(raw:string|null):SlingRecord[]{if(!raw||raw.length>5000)return [];try{const v=JSON.parse(raw);if(v.v!==1||!Array.isArray(v.records)||v.records.length>6)return [];const keys=new Set<string>();return v.records.filter((r:SlingRecord)=>{if(!r||!validSling(r.setup)||!Number.isFinite(r.time)||r.time<=0||r.time>slingDuration||!Number.isInteger(r.score)||r.score<0||r.score>10000)return false;const key=slingRecordKey(r.setup);if(keys.has(key))return false;const f=simulateSling(r.setup);if(f.outcome!=="delivered"||f.score!==r.score||Math.abs(f.time-r.time)>1e-7)return false;keys.add(key);return true;});}catch{return [];}}
export function updateSlingRecords(records:SlingRecord[],flight:SlingFlight){if(flight.outcome!=="delivered")return records;const key=slingRecordKey(flight.setup),old=records.find(r=>slingRecordKey(r.setup)===key);return old&&old.score>=flight.score?records:[...records.filter(r=>slingRecordKey(r.setup)!==key),{setup:flight.setup,score:flight.score,time:flight.time}].slice(-6);}
export function slingFlightJson(f:SlingFlight){return JSON.stringify({v:1,kind:"gravity-sling-flight",setup:f.setup,outcome:f.outcome,time:f.time,score:f.score,events:f.events,frames:f.frames.filter((_,i)=>i%4===0||i===f.frames.length-1)});}

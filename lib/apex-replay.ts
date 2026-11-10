import {apexAi,apexColours,apexGeometry,apexName,defaultApex,noApexInput,validApexRace,validApexSetup,type ApexInput,type ApexRace,type ApexSetup} from "./apex-circuit";
import {csvRow} from "./csv-row";

export type ReplayValues=[number,number,number,number,number,number];
export type ReplayFrame={t:number;cars:ReplayValues[]};
export type ReplayMeter={gas:number;brake:number;boost:number;coast:number;recovery:number;peak:number};
export type ApexReplay={v:1;kind:"apex-replay";source:"room"|"practice"|"demo";setup:ApexSetup;frames:ReplayFrame[];meters:ReplayMeter[];ending:ApexRace};
export type ApexChallenge={v:1;track:ApexSetup["track"];laps:3|5|8;difficulty:0|1|2|3;target:number;grid:number;name:string};
const round=(n:number)=>Math.round(n*1000)/1000;
const emptyMeter=():ReplayMeter=>({gas:0,brake:0,boost:0,coast:0,recovery:0,peak:0});
const frame=(race:ApexRace,masks:number[]=[])=>({t:race.time,cars:race.cars.map((car,i)=>[round(car.distance),round(car.speed),round(car.energy),car.incidents,round(car.recovery),masks[i]||0] as ReplayValues)});
export function beginApexReplay(race:ApexRace,source:ApexReplay["source"]):ApexReplay{return {v:1,kind:"apex-replay",source,setup:{...race.setup},frames:[frame(race)],meters:race.cars.map(emptyMeter),ending:race};}
export function recordApexStep(tape:ApexReplay,before:ApexRace,after:ApexRace,inputs:Record<string,ApexInput>){
  const masks:number[]=[];
  before.cars.forEach((car,i)=>{
    const next=after.cars[i],control=car.human?(inputs[car.id]||noApexInput()):apexAi(before,car),meter=tape.meters[i];
    const seconds=Math.max(0,Math.min(Math.max(0,after.time),next.finish??after.time)-Math.max(0,before.time));
    const recovery=car.recovery>0||next.incidents>car.incidents,boost=control.gas&&!control.brake&&control.boost&&car.energy>0;
    masks[i]=(control.gas?1:0)|(control.brake?2:0)|(boost?4:0)|(recovery?8:0);
    if(car.finish===null&&seconds>0){meter[recovery?"recovery":control.brake?"brake":boost?"boost":control.gas?"gas":"coast"]+=seconds;meter.peak=Math.max(meter.peak,next.speed,car.speed);}
  });
  tape.ending=after;
  if(after.time-tape.frames.at(-1)!.t>=.25-1e-8||after.phase==="finished"&&after.time>tape.frames.at(-1)!.t){if(tape.frames.length<2600)tape.frames.push(frame(after,masks));}
}
export function validApexReplay(value:unknown):value is ApexReplay {
  try{
    if(!value||typeof value!=="object")return false;const tape=value as ApexReplay;
    if(tape.v!==1||tape.kind!=="apex-replay"||!["room","practice","demo"].includes(tape.source)||!validApexSetup(tape.setup)||!validApexRace(tape.ending)||(["track","laps","difficulty","mode","humans","grid","name","second"] as const).some(k=>tape.setup[k]!==tape.ending.setup[k])||!Array.isArray(tape.frames)||tape.frames.length<1||tape.frames.length>2600||!Array.isArray(tape.meters)||tape.meters.length!==6)return false;
    const total=apexGeometry(tape.setup.track).length*tape.setup.laps;
    if(!tape.frames.every((f,i)=>f&&Number.isFinite(f.t)&&f.t>=-3&&f.t<=601&&(i===0||f.t>tape.frames[i-1].t)&&f.t<=tape.ending.time+1e-7&&Array.isArray(f.cars)&&f.cars.length===6&&f.cars.every((c,j)=>Array.isArray(c)&&c.length===6&&c.every(Number.isFinite)&&c[0]>=-50&&c[0]<=total+.01&&c[1]>=0&&c[1]<=104&&c[2]>=0&&c[2]<=100&&Number.isInteger(c[3])&&c[3]>=0&&c[3]<=10000&&c[4]>=0&&c[4]<=10&&Number.isInteger(c[5])&&c[5]>=0&&c[5]<=15&&(i===0||c[0]+.001>=tape.frames[i-1].cars[j][0])&&(i===0||c[3]>=tape.frames[i-1].cars[j][3]))))return false;
    const duration=Math.max(0,tape.ending.time)-Math.max(0,tape.frames[0].t);
    return tape.meters.every(m=>m&&[m.gas,m.brake,m.boost,m.coast,m.recovery,m.peak].every(n=>Number.isFinite(n)&&n>=0)&&m.peak<=104&&m.gas+m.brake+m.boost+m.coast+m.recovery<=duration+.05);
  }catch{return false;}
}
export function readApexReplay(raw:string):ApexReplay|null {if(raw.length>2000000)return null;try{const tape=JSON.parse(raw);if(!validApexReplay(tape))return null;return {v:1,kind:"apex-replay",source:tape.source,setup:tape.setup,frames:tape.frames,meters:tape.meters,ending:tape.ending};}catch{return null;}}
export function apexReplayAt(tape:ApexReplay,time:number,parkFinished=true):ApexRace {
  const frames=tape.frames,t=Math.min(tape.ending.time,Math.max(frames[0].t,time));let lo=0,hi=frames.length-1;
  while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(frames[mid].t<=t)lo=mid;else hi=mid-1;}
  const a=frames[lo],b=frames[Math.min(lo+1,frames.length-1)],f=b.t>a.t?Math.min(1,(t-a.t)/(b.t-a.t)):0;
  return {...tape.ending,time:t,phase:t<0?"countdown":t>=tape.ending.time?tape.ending.phase:"racing",cars:tape.ending.cars.map((car,i)=>{
    const av=a.cars[i],bv=b.cars[i],finished=car.finish!==null&&car.finish<=t,lapTimes:number[]=[];let sum=0;for(const lap of car.lapTimes){sum+=lap;if(sum<=t+1e-8)lapTimes.push(lap);}
    return {...car,distance:finished?car.distance:av[0]+(bv[0]-av[0])*f,speed:finished&&parkFinished?0:av[1]+(bv[1]-av[1])*f,energy:av[2]+(bv[2]-av[2])*f,incidents:av[3],recovery:av[4],finish:finished?car.finish:null,lapTimes,lapStart:lapTimes.reduce((n,v)=>n+v,0)};
  })};
}
export function replayEvents(tape:ApexReplay,slot:number){
  const events:{t:number;kind:"wide"|"lap";value:number}[]=[];let incidents=tape.frames[0].cars[slot][3];for(const f of tape.frames){if(f.cars[slot][3]>incidents){events.push({t:f.t,kind:"wide",value:f.cars[slot][3]-incidents});incidents=f.cars[slot][3];}}
  let sum=0;tape.ending.cars[slot].lapTimes.forEach((lap,i)=>{sum+=lap;if(sum>=tape.frames[0].t)events.push({t:sum,kind:"lap",value:i+1});});return events.sort((a,b)=>a.t-b.t);
}
export function replayLapStats(tape:ApexReplay,slot:number){const laps=tape.ending.cars[slot].lapTimes,mean=laps.length?laps.reduce((a,b)=>a+b,0)/laps.length:0;return {best:laps.length?Math.min(...laps):null,mean,spread:laps.length?Math.sqrt(laps.reduce((n,t)=>n+(t-mean)**2,0)/laps.length):null};}
export function replayTimeAtDistance(tape:ApexReplay,slot:number,distance:number):number|null {
  const frames=tape.frames;if(distance<frames[0].cars[slot][0]||distance>frames.at(-1)!.cars[slot][0]+.001)return null;let lo=0,hi=frames.length-1;
  while(lo<hi){const mid=Math.floor((lo+hi)/2);if(frames[mid].cars[slot][0]>=distance)hi=mid;else lo=mid+1;}
  if(lo===0)return frames[0].t;const a=frames[lo-1],b=frames[lo],d=b.cars[slot][0]-a.cars[slot][0];return d>0?a.t+(b.t-a.t)*Math.min(1,Math.max(0,(distance-a.cars[slot][0])/d)):b.t;
}
export function replayLapProfile(tape:ApexReplay,slot:number,lap:number){
  const car=tape.ending.cars[slot],start=car.lapTimes.slice(0,lap-1).reduce((a,b)=>a+b,0),length=apexGeometry(tape.setup.track).length;
  if(lap<1||lap>car.lapTimes.length)return [];
  return Array.from({length:51},(_,i)=>{const progress=i/50,t=replayTimeAtDistance(tape,slot,(lap-1+progress)*length);if(t===null)return null;const race=apexReplayAt(tape,t,false);return {progress,time:Math.max(0,t)-start,speed:race.cars[slot].speed*3.6};}).filter(p=>p!==null);
}
export function challengeFromReplay(tape:ApexReplay,slot:number):ApexChallenge|null {const car=tape.ending.cars[slot];return car?.finish!==null&&car?.finish!==undefined?{v:1,track:tape.setup.track,laps:tape.setup.laps,difficulty:tape.setup.difficulty,target:Math.round(car.finish*1000)/1000,grid:tape.setup.mode==="solo"&&(tape.setup.grid||0)>0?(slot===0?tape.setup.grid!:slot===tape.setup.grid?0:slot):slot,name:apexName(car.name)}:null;}
export function challengeHash(c:ApexChallenge){return "#challenge="+encodeURIComponent(JSON.stringify(c));}
export function readApexChallenge(raw:string):ApexChallenge|null {if(raw.length>1800||!raw.startsWith("#challenge="))return null;try{const c=JSON.parse(decodeURIComponent(raw.slice(11)));return c?.v===1&&validApexSetup({...defaultApex,track:c.track,laps:c.laps,difficulty:c.difficulty})&&Number.isFinite(c.target)&&c.target>0&&c.target<=601&&Number.isInteger(c.grid)&&c.grid>=0&&c.grid<=5&&typeof c.name==="string"&&c.name.trim()&&c.name.length<=20?{v:1,track:c.track,laps:c.laps,difficulty:c.difficulty,target:c.target,grid:c.grid,name:apexName(c.name)}:null;}catch{return null;}}
export const apexVaultKey="ljl-apex-vault-v1";
export type VaultItem={id:string;tape:ApexReplay};
export function readApexVault(raw:string|null):VaultItem[] {if(!raw||raw.length>1900000)return [];try{const v=JSON.parse(raw);if(v.v!==1||!Array.isArray(v.items)||v.items.length>3)return [];return v.items.filter((item:VaultItem)=>item&&typeof item.id==="string"&&item.id.length<=64&&validApexReplay(item.tape));}catch{return [];}}
export function storeApexReplay(tape:ApexReplay){if(!validApexReplay(tape))throw Error("invalid-replay");const item={id:crypto.randomUUID(),tape},items=[item,...readApexVault(localStorage.getItem(apexVaultKey))].slice(0,3);while(JSON.stringify({v:1,items}).length>1800000&&items.length>1)items.pop();const raw=JSON.stringify({v:1,items});if(raw.length>1800000)throw Error("replay-too-large");localStorage.setItem(apexVaultKey,raw);return item.id;}
export function apexReplayCsv(tape:ApexReplay){return [csvRow(["time_s","car","driver","distance_m","speed_kmh","energy_pct","incidents","recovery_s","throttle","brake","boost"]),...tape.frames.flatMap(f=>f.cars.map((v,i)=>csvRow([round(f.t),i+1,tape.ending.cars[i].name,v[0],round(v[1]*3.6),v[2],v[3],v[4],v[5]&1?1:0,v[5]&2?1:0,v[5]&4?1:0])))].join("\r\n");}
export function replayCarColour(tape:ApexReplay,slot:number){return apexColours.includes(tape.ending.cars[slot]?.colour)?tape.ending.cars[slot].colour:apexColours[0];}

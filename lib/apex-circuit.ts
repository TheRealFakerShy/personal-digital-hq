export const APEX_VERSION=1;
export const APEX_STEP=1/60;
export const apexColours=["#ff8175","#62e4e9","#ffe184","#bba1ff","#9de695","#ffb2dc"];
export type ApexPoint={x:number;y:number};
export const apexTracks=[
  {id:"marina",en:"Marina Loop",zh:"滨湾环线",points:[[170,160],[390,110],[770,130],[870,230],[760,360],[850,490],[590,530],[430,440],[200,500],[100,360]]},
  {id:"ridge",en:"Ridge Sprint",zh:"山脊快线",points:[[150,140],[550,100],[880,150],[820,290],[650,270],[610,440],[820,490],[450,540],[140,460],[100,280]]},
  {id:"park",en:"Switchback Park",zh:"折返公园",points:[[150,180],[400,100],[830,120],[880,250],[600,280],[780,440],[640,530],[400,430],[200,520],[100,390],[300,300]]},
] as const;
export type ApexTrackId=typeof apexTracks[number]["id"];
export type ApexMode="solo"|"local"|"peer"|"online";
export type ApexSetup={track:ApexTrackId;laps:3|5|8;difficulty:0|1|2|3;mode:ApexMode;humans?:number;grid?:number;name:string;second:string};
export const defaultApex:ApexSetup={track:"marina",laps:3,difficulty:1,mode:"solo",name:"Racer",second:"Racer 2"};
export type ApexInput={gas:boolean;brake:boolean;boost:boolean};
export const noApexInput=():ApexInput=>({gas:false,brake:false,boost:false});
export type ApexCar={id:string;name:string;colour:string;human:boolean;distance:number;speed:number;energy:number;recovery:number;incidents:number;finish:number|null;lapStart:number;lapTimes:number[]};
export type ApexRace={v:1;setup:ApexSetup;time:number;phase:"countdown"|"racing"|"finished";cars:ApexCar[]};
export type ApexGeometry={points:(ApexPoint&{distance:number;safe:number;angle:number})[];length:number;path:string};
const cache=new Map<string,ApexGeometry>();
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
export const apexName=(s:string)=>s.replace(/[\u0000-\u001f\u007f]/g,"").trim().slice(0,20)||"Racer";
export function apexGeometry(id:ApexTrackId):ApexGeometry {
  if(cache.has(id))return cache.get(id)!;
  const geometry = buildApexGeometry(apexTracks.find(track => track.id === id)!.points);
  cache.set(id, geometry);
  return geometry;
}
export function buildApexGeometry(control: readonly (readonly [number, number])[]): ApexGeometry {
  const count = control.length;
  const samples: ApexPoint[] = [];
  for (let segment = 0; segment < count; segment++) {
    const before = control[(segment + count - 1) % count];
    const start = control[segment];
    const end = control[(segment + 1) % count];
    const after = control[(segment + 2) % count];
    for (let sample = 0; sample < 40; sample++) {
      const t = sample / 40;
      const axis = (i: 0 | 1) => .5 * (
        2 * start[i] + (-before[i] + end[i]) * t +
        (2 * before[i] - 5 * start[i] + 4 * end[i] - after[i]) * t * t +
        (-before[i] + 3 * start[i] - 3 * end[i] + after[i]) * t * t * t
      );
      samples.push({ x: axis(0), y: axis(1) });
    }
  }
  let distance = 0;
  const points = samples.map((point, i) => {
    if (i) distance += Math.hypot(point.x - samples[i - 1].x, point.y - samples[i - 1].y);
    const previous = samples[(i + samples.length - 2) % samples.length];
    const next = samples[(i + 2) % samples.length];
    const incoming = Math.atan2(point.y - previous.y, point.x - previous.x);
    const outgoing = Math.atan2(next.y - point.y, next.x - point.x);
    const turn = Math.abs(Math.atan2(Math.sin(outgoing - incoming), Math.cos(outgoing - incoming)));
    const span = (Math.hypot(point.x - previous.x, point.y - previous.y) + Math.hypot(next.x - point.x, next.y - point.y)) / 2;
    const safe = clamp(Math.sqrt(36 / Math.max(.001, turn / span)), 31, 88);
    return { ...point, distance, safe, angle: Math.atan2(next.y - previous.y, next.x - previous.x) };
  });
  const last = samples.at(-1)!;
  const length = distance + Math.hypot(last.x - samples[0].x, last.y - samples[0].y);
  const path = "M" + samples.map(point => `${point.x.toFixed(2)},${point.y.toFixed(2)}`).join(" L") + " Z";
  return { points, length, path };
}
export function apexPosition(geometry:ApexGeometry,distance:number){
  const d=((distance%geometry.length)+geometry.length)%geometry.length,p=geometry.points;
  let lo=0,hi=p.length-1;while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(p[mid].distance<=d)lo=mid;else hi=mid-1;}
  const a=p[lo],b=p[(lo+1)%p.length],end=lo===p.length-1?geometry.length:b.distance,t=(d-a.distance)/(end-a.distance);
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,safe:a.safe+(b.safe-a.safe)*t,angle:Math.atan2(b.y-a.y,b.x-a.x)};
}
export function validApexSetup(s:unknown):s is ApexSetup {if(!s||typeof s!=="object")return false;const x=s as ApexSetup;return (x.grid===undefined||Number.isInteger(x.grid)&&x.grid>=0&&x.grid<=5)&&apexTracks.some(t=>t.id===x.track)&&[3,5,8].includes(x.laps)&&[0,1,2,3].includes(x.difficulty)&&["solo","local","peer","online"].includes(x.mode)&&(x.mode!=="online"||Number.isInteger(x.humans)&&x.humans!>=2&&x.humans!<=6)&&[x.name,x.second].every(n=>typeof n==="string"&&n.length>0&&n.length<=20);}
export function createApex(setup:ApexSetup,seed=0):ApexRace {
  if(!validApexSetup(setup))throw Error("invalid-apex-setup");
  const humans=setup.mode==="online"?setup.humans!:setup.mode==="solo"?1:2,colours=apexColours.map((_,i)=>apexColours[(i+Math.abs(Math.trunc(seed))%6)%6]);
  const race:ApexRace={v:1,setup:{...setup,name:apexName(setup.name),second:apexName(setup.second)},time:-3,phase:"countdown",cars:Array.from({length:6},(_,i)=>({id:`car-${i}`,name:i===0?apexName(setup.name):i===1&&humans===2?apexName(setup.second):`CPU ${i+1-humans}`,colour:colours[i],human:i<humans,distance:i===0?0:-i*9,speed:0,energy:100,recovery:0,incidents:0,finish:null,lapStart:0,lapTimes:[]}))};
  if(setup.mode==="solo"&&(setup.grid||0)>0){const grid=setup.grid!;[race.cars[0].distance,race.cars[grid].distance]=[race.cars[grid].distance,race.cars[0].distance];}return race;
}
export function apexAi(race:ApexRace,car:ApexCar):ApexInput {
  return apexPaceInput(apexGeometry(race.setup.track), car, race.setup.difficulty);
}
export function apexPaceInput(geometry: ApexGeometry, car: ApexCar, level: ApexSetup["difficulty"]): ApexInput {
  const margin = [.68, .79, .9, .98][level];
  let target = 88 * margin;
  // Limit the target to a speed the car can brake from before each upcoming corner.
  for (let ahead = 0; ahead <= 190; ahead += 10) {
    const safe = apexPosition(geometry, car.distance + ahead).safe * margin;
    target = Math.min(target, Math.sqrt(safe * safe + 2 * 29 * Math.max(0, ahead - 10)));
  }
  return {
    gas: car.speed < target,
    brake: car.speed > target + 1,
    boost: level >= 2 && target > 76 && car.speed > 65 && car.energy > 20,
  };
}
export function stepApex(race:ApexRace,inputs:Record<string,ApexInput>,dt=APEX_STEP):ApexRace {
  if(race.phase==="finished")return race;
  if(!Number.isFinite(dt)||dt<=0||dt>.1)throw Error("invalid-apex-step");
  const next={...race,time:race.time+dt,cars:race.cars.map(c=>({...c,lapTimes:[...c.lapTimes]}))};
  if(next.time<0)return next;
  next.phase="racing";
  const active=dt-Math.max(0,-race.time),g=apexGeometry(race.setup.track);
  for(const car of next.cars){
    if(car.finish!==null)continue;
    const input=car.human?(inputs[car.id]||noApexInput()):apexAi(race,car);
    advanceApexCar(car, input, g, race.setup.laps, next.time, active);
  }
  if(next.cars.every(c=>c.finish!==null)||next.time>=600)next.phase="finished";
  return next;
}
// Race and time trial callers pass their own copy of the car.
export function advanceApexCar(car: ApexCar, input: ApexInput, geometry: ApexGeometry, laps: number, time: number, active: number) {
  const total = geometry.length * laps;
  if (car.recovery > 0) {
    car.recovery = Math.max(0, car.recovery - active);
    return;
  }
  const safe = apexPosition(geometry, car.distance).safe;
  const boost = input.boost && input.gas && !input.brake && car.energy > 0;
  let acceleration = -3.8;
  if (input.brake) acceleration = -31;
  else if (input.gas) acceleration = 17 * (1 - car.speed / 112) + (boost ? 9 : 0);
  car.speed = clamp(car.speed + acceleration * active, 0, boost ? 103 : 92);
  car.energy = clamp(car.energy + (boost ? -24 : input.brake ? 16 : 3) * active, 0, 100);
  if (car.speed > safe + 7) {
    car.recovery = .75 + (car.speed - safe) * .025;
    car.speed = safe * .6;
    car.incidents++;
    return;
  }
  const before = car.distance;
  const after = before + car.speed * active;
  car.distance = Math.min(after, total);
  const oldLap = Math.max(0, Math.floor(before / geometry.length));
  const newLap = Math.min(laps, Math.floor(car.distance / geometry.length));
  if (newLap > oldLap) {
    const crossing = time - (after - newLap * geometry.length) / Math.max(car.speed, .001);
    car.lapTimes.push(crossing - car.lapStart);
    car.lapStart = crossing;
  }
  if (car.distance >= total) car.finish = time - (after - total) / Math.max(car.speed, .001);
}
export const apexOrder=(r:ApexRace)=>[...r.cars].sort((a,b)=>a.finish!==null&&b.finish!==null?a.finish-b.finish:a.finish!==null?-1:b.finish!==null?1:b.distance-a.distance);
export const apexTime=(n:number|null)=>{if(n===null)return "—";const ticks=Math.round(Math.max(0,n)*100);return `${Math.floor(ticks/6000)}:${(ticks%6000/100).toFixed(2).padStart(5,"0")}`;};
export function validApexRace(value:unknown):value is ApexRace {
  if(!value||typeof value!=="object")return false;const r=value as ApexRace;
  return r.v===1&&validApexSetup(r.setup)&&Number.isFinite(r.time)&&r.time>=-3&&r.time<=601&&["countdown","racing","finished"].includes(r.phase)&&Array.isArray(r.cars)&&r.cars.length===6&&r.cars.every((c,i)=>c&&c.id===`car-${i}`&&typeof c.name==="string"&&c.name.length<=20&&apexColours.includes(c.colour)&&c.human===(i<(r.setup.mode==="online"?r.setup.humans!:r.setup.mode==="solo"?1:2))&&[c.distance,c.speed,c.energy,c.recovery,c.incidents,c.lapStart].every(Number.isFinite)&&c.distance>=-50&&c.distance<=apexGeometry(r.setup.track).length*r.setup.laps+1&&c.speed>=0&&c.speed<=104&&c.energy>=0&&c.energy<=100&&c.recovery>=0&&c.recovery<=10&&Number.isInteger(c.incidents)&&c.incidents>=0&&c.incidents<=10000&&(c.finish===null||Number.isFinite(c.finish)&&c.finish>=0&&c.finish<=601)&&Array.isArray(c.lapTimes)&&c.lapTimes.length<=r.setup.laps&&c.lapTimes.every(t=>Number.isFinite(t)&&t>=0&&t<=601));
}
export type ApexBest={track:ApexTrackId;laps:3|5|8;difficulty:0|1|2|3;time:number;grid?:number;name:string;trace:[number,number][]};
export type ApexSave={v:1;setup:ApexSetup;best:ApexBest[];resume:ApexRace|null};
export const apexRecordKey=(s:Pick<ApexSetup,"track"|"laps"|"difficulty"|"grid">)=>`${s.track}:${s.laps}:${s.difficulty}:${s.grid||0}`;
export function readApexSave(raw:string|null):ApexSave|null {if(!raw||raw.length>1500000)return null;try{const s=JSON.parse(raw) as ApexSave;if(s.v!==1||!validApexSetup(s.setup)||!Array.isArray(s.best)||s.best.length>12||s.resume!==null&&(!validApexRace(s.resume)||s.resume.setup.mode!=="solo"||s.resume.phase==="finished"))return null;for(const b of s.best){if(!b||!apexTracks.some(t=>t.id===b.track)||![3,5,8].includes(b.laps)||![0,1,2,3].includes(b.difficulty)||(b.grid!==undefined&&(!Number.isInteger(b.grid)||b.grid<0||b.grid>5))||!Number.isFinite(b.time)||b.time<=0||b.time>601||typeof b.name!=="string"||b.name.length>20||!Array.isArray(b.trace)||b.trace.length>3500||!b.trace.every((p,i)=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=0&&p[0]<=601&&p[1]>=-50&&p[1]<=apexGeometry(b.track).length*b.laps+1&&(i===0||p[0]>b.trace[i-1][0]&&p[1]>=b.trace[i-1][1])))return null;}return s;}catch{return null;}}
export function apexGhost(trace:[number,number][],time:number){if(!trace.length||time<trace[0][0])return null;for(let i=1;i<trace.length;i++)if(time<=trace[i][0]){const a=trace[i-1],b=trace[i];return a[1]+(b[1]-a[1])*(time-a[0])/(b[0]-a[0]);}return trace.at(-1)![1];}

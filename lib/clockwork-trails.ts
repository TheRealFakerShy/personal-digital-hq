import {csvRow} from "./csv-row";
export type TrailDesign={rows:string[];start:number;finish:number;phase:number};
export type TrailAction="up"|"right"|"down"|"left"|"wait";
export type TrailRun={pos:number;elapsed:number;mask:number;action:TrailAction|null};
export const trailActions:TrailAction[]=["up","right","down","left","wait"];
export const trailActionNames={en:["Up","Right","Down","Left","Wait"],zh:["上移","右移","下移","左移","等待"]};
export const trailPresets:TrailDesign[]=[
  {rows:["..1.*..",".###.#.",".....#.",".#.#...","...#.*.",".#...#.","......."],start:0,finish:48,phase:0},
  {rows:["..0....","#######","#######","#######","#######","#######","#######"],start:0,finish:6,phase:0},
  {rows:[".~~~...",".......","#######","#######","#######","#######","#######"],start:0,finish:6,phase:0},
  {rows:["......*",".......",".......",".......",".......",".......","*......"],start:0,finish:48,phase:0},
  {rows:[".......","#######",".......",".......",".......",".......","......."],start:0,finish:48,phase:0},
  {rows:["..1.*..",".###.#.",".....#.",".#.#...","...#.*.",".#...#.","*......"],start:0,finish:48,phase:2},
];
export const trailPresetNames={en:["Clockwork garden","Wait for the door","The slow lane","Two far corners","A divided field","Three marks"],zh:["时序花园","等门的一步","慢速通道","遥远的两角","隔开的场地","三个标记"]};
export const cloneTrail=(s:TrailDesign):TrailDesign=>({...s,rows:[...s.rows]});
export const trailTile=(s:TrailDesign,pos:number)=>s.rows[Math.floor(pos/7)]?.[pos%7];
export const trailBeacons=(s:TrailDesign)=>s.rows.join("").split("").flatMap((tile,i)=>tile==="*"?[i]:[]);
export function validTrail(value:unknown):value is TrailDesign {
  if(!value||typeof value!=="object")return false;const s=value as TrailDesign;
  return Array.isArray(s.rows)&&s.rows.length===7&&s.rows.every(row=>typeof row==="string"&&/^[.#~0-3*]{7}$/.test(row))&&[s.start,s.finish].every(p=>Number.isInteger(p)&&p>=0&&p<49)&&s.start!==s.finish&&trailTile(s,s.start)==="."&&trailTile(s,s.finish)==="."&&Number.isInteger(s.phase)&&s.phase>=0&&s.phase<4&&trailBeacons(s).length<=3;
}
export const trailBegin=(s:TrailDesign):TrailRun=>({pos:s.start,elapsed:0,mask:0,action:null});
export const trailPhase=(s:TrailDesign,run:TrailRun)=>(s.phase+run.elapsed)%4;
export const trailComplete=(s:TrailDesign,run:TrailRun)=>run.pos===s.finish&&run.mask===(1<<trailBeacons(s).length)-1;
export function validTrailRun(s:TrailDesign,run:TrailRun){const beacons=trailBeacons(s),index=beacons.indexOf(run.pos);return Number.isInteger(run.pos)&&run.pos>=0&&run.pos<49&&trailTile(s,run.pos)!=="#"&&Number.isSafeInteger(run.elapsed)&&run.elapsed>=0&&Number.isInteger(run.mask)&&run.mask>=0&&run.mask<(1<<beacons.length)&&(index<0||!!(run.mask&(1<<index)));}
export function trailStep(s:TrailDesign,run:TrailRun,action:TrailAction):{next:TrailRun|null;reason:"edge"|"wall"|"gate"|"complete"|null}{
  if(!validTrail(s)||!validTrailRun(s,run)||!trailActions.includes(action))throw Error("invalid-trail-step");
  if(trailComplete(s,run))return {next:null,reason:"complete"};
  const row=Math.floor(run.pos/7),col=run.pos%7;
  const [dr,dc]=action==="up"?[-1,0]:action==="right"?[0,1]:action==="down"?[1,0]:action==="left"?[0,-1]:[0,0];
  const nr=row+dr,nc=col+dc;if(nr<0||nr>6||nc<0||nc>6)return {next:null,reason:"edge"};
  const pos=nr*7+nc,tile=trailTile(s,pos);if(tile==="#")return {next:null,reason:"wall"};
  const elapsed=run.elapsed+(action!=="wait"&&tile==="~"?2:1);
  if(action!=="wait"&&/^[0-3]$/.test(tile)&&((s.phase+elapsed)%4)!==Number(tile))return {next:null,reason:"gate"};
  const beacon=trailBeacons(s).indexOf(pos),mask=beacon<0?run.mask:run.mask|(1<<beacon);
  return {next:{pos,elapsed,mask,action},reason:null};
}
// Search (position, phase, collected-mask). Re-entering a gate checks arrival only.
export function solveTrail(s:TrailDesign,from:TrailRun=trailBegin(s)):{path:TrailRun[]|null;settled:number;bound:number}{
  if(!validTrail(s)||!validTrailRun(s,from))throw Error("invalid-trail-solve");
  const bound=49*4*(1<<trailBeacons(s).length),key=(r:TrailRun)=>(r.mask*4+trailPhase(s,r))*49+r.pos;
  type Entry={run:TrailRun;order:number};const heap:Entry[]=[];let order=0;
  const less=(a:Entry,b:Entry)=>a.run.elapsed<b.run.elapsed||a.run.elapsed===b.run.elapsed&&a.order<b.order;
  function push(run:TrailRun){heap.push({run,order:order++});let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(!less(heap[i],heap[p]))break;[heap[i],heap[p]]=[heap[p],heap[i]];i=p;}}
  function pop(){const first=heap[0],last=heap.pop()!;if(heap.length){heap[0]=last;let i=0;while(true){let child=i*2+1;if(child>=heap.length)break;if(child+1<heap.length&&less(heap[child+1],heap[child]))child++;if(!less(heap[child],heap[i]))break;[heap[child],heap[i]]=[heap[i],heap[child]];i=child;}}return first.run;}
  const best=new Map<number,number>([[key(from),from.elapsed]]),previous=new Map<number,{parent:number;run:TrailRun}>();push({...from,action:null});let settled=0;
  while(heap.length){const run=pop(),current=key(run);if(best.get(current)!==run.elapsed)continue;settled++;
    if(trailComplete(s,run)){const path=[run];let id=current;while(previous.has(id)){const edge=previous.get(id)!;path.unshift(edge.run);id=edge.parent;}return {path,settled,bound};}
    for(const action of trailActions){const next=trailStep(s,run,action).next;if(!next)continue;const id=key(next);if((best.get(id)??Infinity)<=next.elapsed)continue;best.set(id,next.elapsed);previous.set(id,{parent:current,run});push(next);}
  }
  return {path:null,settled,bound};
}
export function paintTrail(s:TrailDesign,pos:number,tool:string):TrailDesign|null {
  if(!Number.isInteger(pos)||pos<0||pos>48)return null;const next=cloneTrail(s);
  if(tool==="start")next.start=pos;else if(tool==="finish")next.finish=pos;else if(/^[.#~0-3*]$/.test(tool))next.rows[Math.floor(pos/7)]=next.rows[Math.floor(pos/7)].slice(0,pos%7)+tool+next.rows[Math.floor(pos/7)].slice(pos%7+1);else return null;
  return validTrail(next)?next:null;
}
export function rotateTrail(s:TrailDesign):TrailDesign {const dest=(p:number)=>(p%7)*7+6-Math.floor(p/7),tiles=Array(49).fill(".");s.rows.join("").split("").forEach((tile,i)=>tiles[dest(i)]=tile);return {rows:Array.from({length:7},(_,r)=>tiles.slice(r*7,r*7+7).join("")),start:dest(s.start),finish:dest(s.finish),phase:s.phase};}
export function dailyTrail(date:string):TrailDesign {
  const parsed=new Date(date+"T00:00:00.000Z");if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==date)throw Error("invalid-trail-date");
  let hash=2166136261;for(const c of date)hash=Math.imul(hash^c.charCodeAt(0),16777619)>>>0;
  let design=cloneTrail(trailPresets[hash%4]);for(let i=0;i<(hash>>>3)%4;i++)design=rotateTrail(design);design.phase=(hash>>>7)%4;return design;
}
export function trailDay(now:Date=new Date()){const parts=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Singapore",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now);return ["year","month","day"].map(type=>parts.find(p=>p.type===type)!.value).join("-");}
export function trailHash(s:TrailDesign){return "#trail="+encodeURIComponent(JSON.stringify({v:1,design:s}));}
export function trailRecipe(s:TrailDesign){return JSON.stringify({v:1,design:s},null,2);}
export function readTrail(raw:string):TrailDesign|null {if(raw.length>3000)return null;try{const v=JSON.parse(raw.startsWith("#trail=")?decodeURIComponent(raw.slice(7)):raw);if(v.v!==1||!validTrail(v.design))return null;const s=v.design;return {rows:[...s.rows],start:s.start,finish:s.finish,phase:s.phase};}catch{return null;}}
export function trailCsv(s:TrailDesign,history:TrailRun[]){return [csvRow(["step","action","row","column","elapsed_ticks","phase","collected_mask"]),...history.map((run,i)=>csvRow([i,run.action??"start",Math.floor(run.pos/7)+1,run.pos%7+1,run.elapsed,trailPhase(s,run),run.mask]))].join("\r\n");}
export function trailNotes(s:TrailDesign,history:TrailRun[],proposal:TrailRun[]|null,zh:boolean){return `# ${zh?"时序迷宫":"Clockwork Trails"}\n\n${trailRecipe(s)}\n\n${zh?"实际行动记录":"Actual action record"}\n\n${trailCsv(s,history)}\n\n`+(proposal?`${zh?"从当前进度出发的最短耗时提案":"Minimum-time proposal from current progress"}\n\n${trailCsv(s,proposal)}\n\n`:"")+`${zh?"上下左右移动；普通地面 1 格耗时 1，慢速地面耗时 2，等待耗时 1。门只检查进入瞬间：到达节拍必须等于门号。收齐标记后到达终点。求解最小耗时，可能存在多条并列路线。":"Orthogonal moves: floor costs 1 tick, slow terrain 2, waiting 1. Gates check arrival only: arrival phase must match the gate number. Collect all marks and reach the finish. The solver minimises elapsed ticks; equal-cost routes may exist."}\n`;}

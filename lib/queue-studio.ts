import {csvRow} from "./csv-row";
export type QueueSetup={minutes:10|20|30;rate:number;service:number;variation:number;burst:number;serversA:number;serversB:number;seed:number;target:number};
export type QueueJob={id:number;arrival:number;service:number};
export type QueueVisit=QueueJob&{server:number;start:number;finish:number;wait:number};
export type QueueRun={servers:number;visits:QueueVisit[];mean:number;p95:number;maxWait:number;peak:number;completed:number;waiting:number;busy:number;utilization:number;finish:number;area:number;timeline:{t:number;q:number}[]};
export type QueueExperiment={setup:QueueSetup;jobs:QueueJob[];a:QueueRun;b:QueueRun;scan:QueueRun[];end:number};
export const defaultQueue:QueueSetup={minutes:10,rate:6,service:35,variation:65,burst:70,serversA:3,serversB:4,seed:1911,target:60};
export const queuePresets=[
  {en:"Support desk",zh:"支持服务台",setup:defaultQueue},
  {en:"A busy coffee counter",zh:"忙碌的咖啡柜台",setup:{...defaultQueue,rate:10,service:25,variation:60,burst:85,serversA:4,serversB:5,seed:881}},
  {en:"Event check-in",zh:"活动签到",setup:{...defaultQueue,rate:12,service:15,variation:35,burst:90,serversA:2,serversB:3,seed:104}},
  {en:"A steady line",zh:"平稳流水",setup:{...defaultQueue,rate:6,service:30,variation:0,burst:0,serversA:3,serversB:4,seed:1}},
] satisfies {en:string;zh:string;setup:QueueSetup}[];
export function validQueue(value:unknown):value is QueueSetup{if(!value||typeof value!=="object")return false;const s=value as QueueSetup;return [10,20,30].includes(s.minutes)&&Number.isInteger(s.rate)&&s.rate>=3&&s.rate<=24&&Number.isInteger(s.service)&&s.service>=15&&s.service<=120&&[s.variation,s.burst].every(n=>Number.isInteger(n)&&n>=0&&n<=100)&&[s.serversA,s.serversB].every(n=>Number.isInteger(n)&&n>=1&&n<=8)&&Number.isInteger(s.seed)&&s.seed>=1&&s.seed<=99999&&Number.isInteger(s.target)&&s.target>=0&&s.target<=300;}
export const cloneQueue=(s:QueueSetup):QueueSetup=>({minutes:s.minutes,rate:s.rate,service:s.service,variation:s.variation,burst:s.burst,serversA:s.serversA,serversB:s.serversB,seed:s.seed,target:s.target});
export function queueJobs(s:QueueSetup):QueueJob[]{if(!validQueue(s))throw Error("invalid-queue");const count=s.minutes*s.rate,T=s.minutes*60,interval=60/s.rate;let seed=s.seed>>>0;const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};return Array.from({length:count},(_,i)=>{const u=(i+.5)/count,warped=u+.75*s.burst/100*Math.sin(2*Math.PI*u)/(2*Math.PI),arrival=Math.max(0,Math.min(T-1e-6,warped*T+(random()-.5)*.9*interval*s.variation/100)),service=s.service*(1+.8*s.variation/100*(2*random()-1));return {id:i+1,arrival,service};}).sort((a,b)=>a.arrival-b.arrival||a.id-b.id);}
export function queueRun(jobs:QueueJob[],servers:number,horizon:number):QueueRun{
  if(!Number.isInteger(servers)||servers<1||servers>8||!Number.isFinite(horizon)||horizon<=0||jobs.length>720||jobs.some((j,i)=>!Number.isFinite(j.arrival)||j.arrival<0||!Number.isFinite(j.service)||j.service<=0||i>0&&j.arrival<jobs[i-1].arrival))throw Error("invalid-run");
  const available=Array(servers).fill(0) as number[],visits=jobs.map(job=>{let server=0;for(let i=1;i<servers;i++)if(available[i]<available[server])server=i;const start=available[server]<=job.arrival+1e-9?job.arrival:available[server],finish=start+job.service;available[server]=finish;return {...job,server,start,finish,wait:start-job.arrival};}),waits=visits.map(v=>v.wait).sort((a,b)=>a-b),events=new Map<number,number>();
  for(const v of visits){events.set(v.arrival,(events.get(v.arrival)||0)+1);events.set(v.start,(events.get(v.start)||0)-1);}
  let q=0,peak=0,area=0,last=0;const timeline=[{t:0,q:0}];for(const [t,change] of [...events].sort((a,b)=>a[0]-b[0])){area+=q*(t-last);q+=change;peak=Math.max(peak,q);timeline.push({t,q});last=t;}
  const finish=Math.max(0,...visits.map(v=>v.finish));timeline.push({t:Math.max(horizon,finish),q:0});
  return {servers,visits,mean:waits.length?waits.reduce((a,b)=>a+b,0)/waits.length:0,p95:waits[Math.max(0,Math.ceil(waits.length*.95)-1)]??0,maxWait:waits.at(-1)??0,peak,completed:visits.filter(v=>v.finish<=horizon).length,waiting:visits.filter(v=>v.arrival<=horizon&&v.start>horizon).length,busy:visits.filter(v=>v.start<=horizon&&v.finish>horizon).length,utilization:visits.reduce((n,v)=>n+Math.max(0,Math.min(horizon,v.finish)-Math.min(horizon,v.start)),0)/(horizon*servers),finish,area,timeline};
}
export function queueExperiment(setup:QueueSetup):QueueExperiment{if(!validQueue(setup))throw Error("invalid-queue");const s=cloneQueue(setup),jobs=queueJobs(s),scan=Array.from({length:8},(_,i)=>queueRun(jobs,i+1,s.minutes*60));return {setup:s,jobs,a:scan[s.serversA-1],b:scan[s.serversB-1],scan,end:Math.max(s.minutes*60,scan[s.serversA-1].finish,scan[s.serversB-1].finish)};}
export function queueAt(run:QueueRun,time:number){const t=Math.max(0,time),waiting=run.visits.filter(v=>v.arrival<=t&&v.start>t),serving=run.visits.filter(v=>v.start<=t&&v.finish>t),done=run.visits.filter(v=>v.finish<=t).length,arrived=waiting.length+serving.length+done;return {waiting,serving,done,arrived};}
export function queuePath(run:QueueRun,end:number,max:number){let q=0;return run.timeline.map((point,i)=>{const x=40+point.t/end*820,y=230-point.q/Math.max(1,max)*180,previous=230-q/Math.max(1,max)*180;q=point.q;return i?`L${x.toFixed(2)},${previous.toFixed(2)}L${x.toFixed(2)},${y.toFixed(2)}`:`M${x.toFixed(2)},${y.toFixed(2)}`;}).join(" ");}
export const queueTime=(seconds:number)=>`${Math.floor(Math.max(0,seconds)/60)}:${Math.floor(Math.max(0,seconds)%60).toString().padStart(2,"0")}`;
export function queueRecipe(s:QueueSetup){return JSON.stringify({v:1,kind:"queue-studio",setup:cloneQueue(s)});}
export function readQueue(raw:string):QueueSetup|null{if(raw.length>4000)return null;try{const v=JSON.parse(raw);return v.v===1&&v.kind==="queue-studio"&&validQueue(v.setup)?cloneQueue(v.setup):null;}catch{return null;}}
export const queueHash=(s:QueueSetup)=>"#queue="+encodeURIComponent(queueRecipe(s));
export function readQueueHash(hash:string){if(hash.length>6000||!hash.startsWith("#queue="))return null;try{return readQueue(decodeURIComponent(hash.slice(7)));}catch{return null;}}
export function queueCsv(x:QueueExperiment){return [csvRow(["job","arrival_s","service_s","A_server","A_start_s","A_finish_s","A_wait_s","B_server","B_start_s","B_finish_s","B_wait_s"]),...x.a.visits.map((a,i)=>{const b=x.b.visits[i];return csvRow([a.id,a.arrival.toFixed(4),a.service.toFixed(4),a.server+1,a.start.toFixed(4),a.finish.toFixed(4),a.wait.toFixed(4),b.server+1,b.start.toFixed(4),b.finish.toFixed(4),b.wait.toFixed(4)]);})].join("\r\n");}
export const queueStorageKey="ljl-queue-studio-v1";

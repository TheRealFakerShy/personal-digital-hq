import {csvRow} from "./csv-row";
export type StintCompound="S"|"M"|"H";
export type StintPlan={stop:number;compound:StintCompound};
export type StintState={laps:number;gap:number;initialAge:number;pitLoss:number;outlapLoss:number;trafficLoss:number;trafficWindow:number;wear:number;windowFrom:number;windowTo:number;pitPercent:number;a:StintPlan;b:StintPlan};
export type StintLap={lap:number;compound:StintCompound;age:number;running:number;traffic:number;outlap:number;pit:number;start:number;driveEnd:number;end:number};
export const stintTyres={S:{offset:-.8,degradation:.22},M:{offset:0,degradation:.12},H:{offset:.55,degradation:.07}} as const;
export const defaultStint:StintState={laps:20,gap:2,initialAge:8,pitLoss:20,outlapLoss:1,trafficLoss:.4,trafficWindow:3,wear:100,windowFrom:0,windowTo:0,pitPercent:40,a:{stop:6,compound:"S"},b:{stop:10,compound:"H"}};
export const cloneStint=(s:StintState):StintState=>({...s,a:{...s.a},b:{...s.b}});
export const stintPresets:StintState[]=[defaultStint,{...defaultStint,trafficLoss:1,trafficWindow:5},{...defaultStint,windowFrom:6,windowTo:8},{...defaultStint,laps:28,initialAge:12,wear:180,a:{stop:7,compound:"H"},b:{stop:12,compound:"S"}}];
export const stintPresetNames={en:["Early soft tyres","A close pair","A lower-loss window","Faster tyre ageing"],zh:["提前换上软胎","近距离的两车","折损降低的窗口","更快的轮胎衰退"]};
const stepped=(n:number,min:number,max:number,step=1)=>Number.isFinite(n)&&n>=min&&n<=max&&Math.abs((n-min)/step-Math.round((n-min)/step))<1e-8;
export function validStint(value:unknown):value is StintState {if(!value||typeof value!=="object")return false;const s=value as StintState;return stepped(s.laps,5,40)&&stepped(s.gap,0,10,.5)&&stepped(s.initialAge,0,20)&&stepped(s.pitLoss,10,35,.5)&&stepped(s.outlapLoss,0,5,.5)&&stepped(s.trafficLoss,0,1,.1)&&stepped(s.trafficWindow,0,5,.5)&&stepped(s.wear,50,200,10)&&stepped(s.pitPercent,0,100,10)&&[s.a,s.b].every(p=>p&&stepped(p.stop,0,s.laps-1)&&Object.hasOwn(stintTyres,p.compound))&&(s.windowFrom===0?s.windowTo===0:stepped(s.windowFrom,1,s.laps-1)&&stepped(s.windowTo,s.windowFrom,s.laps-1));}
export function simulateStint(s:StintState){
  if(!validStint(s))throw Error("invalid-stint-state");
  const cars=[{time:0,age:s.initialAge,compound:"M" as StintCompound,plan:s.a,rows:[] as StintLap[]},{time:s.gap,age:s.initialAge,compound:"M" as StintCompound,plan:s.b,rows:[] as StintLap[]}];
  const rows:{lap:number;a:StintLap;b:StintLap;gap:number}[]=[];
  for(let lap=1;lap<=s.laps;lap++){
    const before=cars[0].time-cars[1].time;
    const penalties=[before>1e-8&&before<=s.trafficWindow+1e-8?s.trafficLoss:0,before< -1e-8&&-before<=s.trafficWindow+1e-8?s.trafficLoss:0];
    const pair=cars.map((car,i)=>{
      const tyre=stintTyres[car.compound],outlap=car.plan.stop>0&&lap===car.plan.stop+1?s.outlapLoss:0;
      const running=90+tyre.offset+tyre.degradation*(s.wear/100)*car.age-.03*(lap-1)+penalties[i]+outlap;
      const stopped=car.plan.stop===lap,discount=s.windowFrom>0&&lap>=s.windowFrom&&lap<=s.windowTo?s.pitPercent/100:1,pit=stopped?s.pitLoss*discount:0;
      const record={lap,compound:car.compound,age:car.age,running,traffic:penalties[i],outlap,pit,start:car.time,driveEnd:car.time+running,end:car.time+running+pit};
      car.rows.push(record);car.time=record.end;car.age++;if(stopped){car.age=0;car.compound=car.plan.compound;}return record;
    });
    rows.push({lap,a:pair[0],b:pair[1],gap:pair[0].end-pair[1].end});
  }
  const gap=cars[0].time-cars[1].time;
  return {rows,a:cars[0].rows,b:cars[1].rows,gap,duration:Math.max(cars[0].time,cars[1].time),winner:Math.abs(gap)<1e-8?"tie":gap<0?"A":"B"};
}
export function stintAt(rows:StintLap[],time:number){
  if(!rows.length||!Number.isFinite(time))return null;
  const t=Math.max(0,time),first=rows[0],last=rows.at(-1)!;
  if(t<first.start)return {phase:"approach" as const,progress:(t-first.start)/first.running,record:first};
  if(t>=last.end)return {phase:"finished" as const,progress:last.lap,record:last};
  for(const record of rows){if(t>=record.end)continue;return t<record.driveEnd?{phase:"running" as const,progress:record.lap-1+(t-record.start)/record.running,record}:{phase:"pit" as const,progress:record.lap,record};}
  return null;
}
export function stintScan(s:StintState){const candidates=Array.from({length:s.laps},(_,stop)=>{const result=simulateStint({...s,a:{...s.a,stop}});return {stop,gap:result.gap,a:result.a.at(-1)!.end,b:result.b.at(-1)!.end};}),best=Math.min(...candidates.map(c=>c.gap));return candidates.map(c=>({...c,best:Math.abs(c.gap-best)<1e-8}));}
export function stintBridge(laps:number,pitLoss:number){const next={...cloneStint(defaultStint),laps,pitLoss,a:{...defaultStint.a,stop:Math.min(6,laps-1)},b:{...defaultStint.b,stop:Math.min(10,laps-1)}};if(!validStint(next))throw Error("invalid-stint-bridge");return next;}
export function stintHash(s:StintState){return "#stint="+encodeURIComponent(JSON.stringify({v:1,settings:s}));}
export function stintRecipe(s:StintState){return JSON.stringify({v:1,settings:s},null,2);}
export function readStint(raw:string):StintState|null {if(raw.length>4000)return null;try{const v=JSON.parse(raw.startsWith("#stint=")?decodeURIComponent(raw.slice(7)):raw);if(v.v!==1||!validStint(v.settings))return null;const s=v.settings;return {laps:s.laps,gap:s.gap,initialAge:s.initialAge,pitLoss:s.pitLoss,outlapLoss:s.outlapLoss,trafficLoss:s.trafficLoss,trafficWindow:s.trafficWindow,wear:s.wear,windowFrom:s.windowFrom,windowTo:s.windowTo,pitPercent:s.pitPercent,a:{stop:s.a.stop,compound:s.a.compound},b:{stop:s.b.stop,compound:s.b.compound}};}catch{return null;}}
export function stintCsv(s:StintState){const result=simulateStint(s);return [csvRow(["lap","A_compound","A_age","A_running_s","A_traffic_s","A_outlap_s","A_pit_s","A_end_s","B_compound","B_age","B_running_s","B_traffic_s","B_outlap_s","B_pit_s","B_end_s","A_minus_B_s"]),...result.rows.map(r=>csvRow([r.lap,r.a.compound,r.a.age,r.a.running,r.a.traffic,r.a.outlap,r.a.pit,r.a.end,r.b.compound,r.b.age,r.b.running,r.b.traffic,r.b.outlap,r.b.pit,r.b.end,r.gap]))].join("\r\n");}
export function stintNotes(s:StintState,zh:boolean,reference:StintState|null=null):string {const r=simulateStint(s);return `# ${zh?"轮胎节奏沙盘":"Stint Studio"}\n\n${stintRecipe(s)}\n\nA: ${r.a.at(-1)!.end.toFixed(3)} s\nB: ${r.b.at(-1)!.end.toFixed(3)} s\nA − B: ${r.gap.toFixed(3)} s\n\n${stintCsv(s)}\n\n${zh?"本站假设模型。共同基准 90 秒，燃油简化项每圈减少 0.03 秒。S/M/H 的基础差为 −0.8/0/0.55 秒，线性衰退为 0.22/0.12/0.07 秒每胎龄圈，再乘衰退倍率。两车从 M 胎开始；进站在所选圈结束后计损失，新胎从下一圈开始。跟车损失由上一圈计时线差计算，折损窗口只调整进站损失。示意图匀速插值，并把进站表示为计时线停留。":"Authored assumptions: shared 90-second reference and 0.03-second per-lap fuel reduction. S/M/H offsets are −0.8/0/0.55 seconds; linear age penalties are 0.22/0.12/0.07 seconds per tyre-age lap times the wear multiplier. Both begin on M. Stops add loss after the selected lap; new tyres start on the next lap. Following loss uses the previous completed-lap time difference. Reduced-loss windows change pit loss only. Replay uses uniform lap interpolation and a hold at the timing line for a stop."}\n`+(reference?`\n## ${zh?"固定对照":"Pinned reference"}\n\n${stintNotes(reference,zh).replace(/^#[^\n]+\n\n/,"")}`:"");}

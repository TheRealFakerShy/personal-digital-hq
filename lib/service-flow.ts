import type {Locale} from "@/lib/site";

export const flowDay=480;
export const flowRates={prepare:35,review:55}; // Fictional S$/staff-hour; paid for the full eight-hour day.
export type FlowSettings={requests:number;prepareStaff:number;reviewStaff:number;prepareMinutes:number;reviewMinutes:number;rework:number;pattern:"steady"|"burst"};
export const flowDefault:FlowSettings={requests:60,prepareStaff:2,reviewStaff:1,prepareMinutes:6,reviewMinutes:12,rework:30,pattern:"steady"};
export const flowPresets=[
  {id:"baseline",en:"A shared receiving team",zh:"共用接收团队",settings:flowDefault},
  {id:"faster",en:"Prepare twice as fast",zh:"前端准备快一倍",settings:{...flowDefault,prepareMinutes:3}},
  {id:"capacity",en:"Add receiving capacity",zh:"增加接收人手",settings:{...flowDefault,reviewStaff:2}},
  {id:"quality",en:"Remove the repeat visit",zh:"消除返工回流",settings:{...flowDefault,rework:0}},
];
export type FlowStage="prepare"|"review";
export type FlowInput={id:number;arrival:number;repeat:boolean};
export type FlowVisit={id:number;stage:FlowStage;cycle:number;ready:number;start:number;end:number;worker:number;order:number};
export type FlowRequest=FlowInput&{visits:FlowVisit[];finished:number};
export type FlowResult=ReturnType<typeof simulateRequests>;

export function generatedRequests(settings:FlowSettings):FlowInput[] {
  return Array.from({length:settings.requests},(_,i)=>{
    const share=i/settings.requests;
    const arrival=Math.round(settings.pattern==="burst"?(share<.5?share*180:90+(share-.5)*660):share*420);
    // Evenly assigned repeat visits, not independent random draws.
    const repeat=Math.floor((i+1)*settings.rework/100)>Math.floor(i*settings.rework/100);
    return {id:i+1,arrival,repeat};
  });
}

export function simulateRequests(settings:FlowSettings,inputs:readonly FlowInput[]) {
  const requests:FlowRequest[]=inputs.map(r=>({...r,visits:[],finished:0}));
  const byId=new Map(requests.map(r=>[r.id,r]));
  type Queued={id:number;stage:FlowStage;cycle:number;ready:number;order:number};
  type Event={at:number;kind:"arrival"|"finish";id:number;visit?:FlowVisit};
  const queues:Record<FlowStage,Queued[]>={prepare:[],review:[]};
  const workers:Record<FlowStage,boolean[]>={prepare:Array(settings.prepareStaff).fill(false),review:Array(settings.reviewStaff).fill(false)};
  const events:Event[]=inputs.map(r=>({at:r.arrival,kind:"arrival",id:r.id}));
  let order=0;
  const enqueue=(id:number,stage:FlowStage,cycle:number,ready:number)=>queues[stage].push({id,stage,cycle,ready,order:order++});
  while(events.length){
    events.sort((a,b)=>a.at-b.at||(a.kind===b.kind?0:a.kind==="finish"?-1:1)||a.id-b.id);
    const at=events[0].at,batch:Event[]=[];
    while(events[0]?.at===at)batch.push(events.shift()!);
    // All completions precede new arrivals at a tie; request ID breaks remaining ties.
    for(const event of batch){
      if(event.kind==="arrival"){enqueue(event.id,"prepare",0,at);continue;}
      const v=event.visit!,r=byId.get(event.id)!;
      workers[v.stage][v.worker]=false;
      if(v.stage==="prepare")enqueue(r.id,"review",v.cycle,at);
      else if(r.repeat&&v.cycle===0)enqueue(r.id,"prepare",1,at);
      else r.finished=at;
    }
    for(const stage of ["prepare","review"] as const){
      for(let worker=0;worker<workers[stage].length;worker++){
        if(workers[stage][worker]||!queues[stage].length)continue;
        const next=queues[stage].shift()!;
        const end=at+(stage==="prepare"?settings.prepareMinutes:settings.reviewMinutes);
        const visit:FlowVisit={...next,start:at,end,worker};
        byId.get(next.id)!.visits.push(visit);
        workers[stage][worker]=true;
        events.push({at:end,kind:"finish",id:next.id,visit});
      }
    }
  }
  const finished=requests.filter(r=>r.finished<=flowDay);
  const unfinished=requests.filter(r=>r.finished>flowDay&&r.arrival<=flowDay);
  const durations=finished.map(r=>r.finished-r.arrival);
  const cost=(settings.prepareStaff*flowRates.prepare+settings.reviewStaff*flowRates.review)*flowDay/60;
  const busy=(stage:FlowStage)=>requests.flatMap(r=>r.visits).filter(v=>v.stage===stage).reduce((n,v)=>n+Math.max(0,Math.min(flowDay,v.end)-v.start),0);
  return {settings:{...settings},requests,completed:finished.length,unfinished:unfinished.length,
    repeated:requests.filter(r=>r.repeat).length,cost,
    costPerCompleted:finished.length?cost/finished.length:null,
    averageCompleted:durations.length?durations.reduce((a,b)=>a+b,0)/durations.length:null,
    averagePendingAge:unfinished.length?unfinished.reduce((n,r)=>n+flowDay-r.arrival,0)/unfinished.length:null,
    clearAt:Math.max(0,...requests.map(r=>r.finished)),
    prepareBusy:busy("prepare"),reviewBusy:busy("review")};
}
export const serviceFlow=(settings:FlowSettings)=>simulateRequests(settings,generatedRequests(settings));
export function requestAt(request:FlowRequest,minute:number):{state:"future"|"done"|"working"|"waiting";stage?:FlowStage;visit?:FlowVisit}{
  if(request.arrival>minute)return {state:"future"};
  if(request.finished<=minute)return {state:"done"};
  const visit=request.visits.find(v=>v.ready<=minute&&v.end>minute)!;
  return {state:visit.start<=minute?"working":"waiting",stage:visit.stage,visit};
}
export function flowAt(result:FlowResult,minute:number){
  const counts={future:0,done:0,prepareWorking:0,prepareWaiting:0,reviewWorking:0,reviewWaiting:0};
  for(const r of result.requests){
    const state=requestAt(r,minute);
    if(state.state==="future"||state.state==="done")counts[state.state]++;
    else counts[(state.stage!+(state.state==="working"?"Working":"Waiting")) as "prepareWorking"|"prepareWaiting"|"reviewWorking"|"reviewWaiting"]++;
  }
  return counts;
}
const bounds={requests:[24,96],prepareStaff:[1,4],reviewStaff:[1,4],prepareMinutes:[3,15],reviewMinutes:[5,25],rework:[0,50]} as const;
export function decodeFlow(raw:string):{settings:FlowSettings;invalid:boolean}{
  const value=new URLSearchParams(raw).get("flow");
  if(value===null)return {settings:{...flowDefault},invalid:false};
  const parts=value.split(".");
  if(parts.length!==8||parts[0]!=="1"||!["steady","burst"].includes(parts[7]))return {settings:{...flowDefault},invalid:true};
  const settings={pattern:parts[7]} as FlowSettings;
  for(const [i,key] of (Object.keys(bounds) as (keyof typeof bounds)[]).entries()){
    const part=parts[i+1],n=Number(part),[min,max]=bounds[key];
    if(!/^\d+$/.test(part)||!Number.isSafeInteger(n)||n<min||n>max)return {settings:{...flowDefault},invalid:true};
    settings[key]=n;
  }
  return {settings,invalid:false};
}
export function encodeFlow(s:FlowSettings){return [1,s.requests,s.prepareStaff,s.reviewStaff,s.prepareMinutes,s.reviewMinutes,s.rework,s.pattern].join(".");}
export function flowCsv(result:FlowResult){
  const lines=[["request","arrival_min","repeat_assigned","finished_min","complete_by_480","stage","cycle","worker","ready_min","start_min","end_min","wait_min"]];
  for(const r of result.requests)for(const v of r.visits)lines.push([r.id,r.arrival,r.repeat,r.finished,r.finished<=flowDay,v.stage,v.cycle+1,v.worker+1,v.ready,v.start,v.end,v.start-v.ready].map(String));
  return lines.map(row=>row.join(",")).join("\r\n")+"\r\n";
}
export function flowMemo(result:FlowResult,locale:Locale,pinned:FlowResult|null=null){
  const zh=locale==="zh";
  function block(r:FlowResult,label:string){
    const s=r.settings;
    return [`## ${label}`,`requests=${s.requests}; pattern=${s.pattern}; prepare_staff=${s.prepareStaff}; review_staff=${s.reviewStaff}; prepare_minutes=${s.prepareMinutes}; review_minutes=${s.reviewMinutes}; repeat_percent=${s.rework}`,
      `${zh?"分配返工":"Assigned repeats"}: ${r.repeated}`,
      `${zh?"480 分钟时完成 / 未完结":"Completed / unfinished at minute 480"}: ${r.completed} / ${r.unfinished}`,
      `${zh?"已完成样本平均历时（分钟）":"Mean elapsed time among completions (min)"}: ${r.averageCompleted?.toFixed(2)??"—"}`,
      `${zh?"未完结请求平均已历时（分钟）":"Mean age of unfinished requests (min)"}: ${r.averagePendingAge?.toFixed(2)??"—"}`,
      `${zh?"当日计划人力成本 / 每个当日完结请求成本（新币）":"Planned day labour cost / cost per completion (S$)"}: ${r.cost} / ${r.costPerCompleted?.toFixed(2)??"—"}`,
      `${zh?"恒定人手下全部清空时点（分钟）":"Projected clearance at constant staffing (min)"}: ${r.clearAt}`].join("\n");
  }
  return [zh?"# 服务流实验记录":"# Service-flow experiment",
    zh?"本站原创虚构练习，确定性排队；没有真实客户数据。":"Original website-authored fictional exercise; deterministic queues with no real customer data.",
    block(result,zh?"当前方案":"Current scenario"),pinned?block(pinned,zh?"固定对照":"Pinned comparison"):"",
    zh?"## 口径":"## Model basis",
    zh?"营业日为 480 分钟，请求在前 420 分钟到达。两组人员各自先到先服务、不可中断，每个请求先准备再接收；指定返工者完整重复一次。时点相同时先处理完成事件，再处理新到达，同类按请求编号排序。准备与接收小时单价分别假设为 35、55 新币，按整日人手计费；未计设备、场地、间接费用或次日成本。":"The day is 480 minutes; arrivals occur during the first 420. Each team serves its own FIFO queue without pre-emption. Requests visit preparation then receiving; assigned repeats make one complete second cycle. Completions precede arrivals at a tie, with request ID resolving remaining ties. Fictional hourly rates are S$35 for preparation and S$55 for receiving, paid for the full day. Equipment, premises, overhead and next-day costs are excluded.",
    zh?"480 分钟后的排程仅用于展示积压清空，不能算作当日完成。已完成样本均值需与未完结数量和年龄一起读。固定对照只保留在当前页面。":"Scheduling beyond minute 480 only shows projected backlog clearance; those completions are excluded from same-day output. Read the completed-sample mean alongside unfinished counts and ages. Pinned state lasts on this page.",
    "https://www.ronaldoli.com"+(zh?"/zh":"")+"/work/service-flow?flow="+encodeFlow(result.settings)+"#flow-lab-title"].filter(Boolean).join("\n\n");
}

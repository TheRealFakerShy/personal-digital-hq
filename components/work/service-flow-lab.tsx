"use client";

import {useEffect,useMemo,useState,useSyncExternalStore} from "react";
import {useHydrated} from "@/lib/use-hydrated";
import {saveBrowserFile} from "@/lib/browser-download";
import {decodeFlow,encodeFlow,flowAt,flowCsv,flowDay,flowMemo,flowPresets,flowRates,requestAt,serviceFlow,type FlowResult,type FlowSettings} from "@/lib/service-flow";
import type {Locale} from "@/lib/site";
import s from "./service-flow.module.css";

const changed="ljl-service-flow-change";
const subscribe=(notify:()=>void)=>{window.addEventListener("popstate",notify);window.addEventListener(changed,notify);return()=>{window.removeEventListener("popstate",notify);window.removeEventListener(changed,notify);};};
const snapshot=()=>location.search;
const server=()=>"";
const motionSubscribe=(notify:()=>void)=>{const m=matchMedia("(prefers-reduced-motion: reduce)");m.addEventListener("change",notify);return()=>m.removeEventListener("change",notify);};
const reducedSnapshot=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const num=(n:number|null,d=1)=>n===null?"—":n.toLocaleString("en-SG",{maximumFractionDigits:d});

export function ServiceFlowLab({locale}:{locale:Locale}) {
  const zh=locale==="zh",ready=useHydrated();
  const raw=useSyncExternalStore(subscribe,snapshot,server);
  const decoded=useMemo(()=>decodeFlow(raw),[raw]),settings=decoded.settings;
  const result=useMemo(()=>serviceFlow(settings),[settings]);
  const reduced=useSyncExternalStore(motionSubscribe,reducedSnapshot,()=>false);
  const [minute,setMinute]=useState(flowDay),[playing,setPlaying]=useState(false);
  const [selected,setSelected]=useState(1),[pinned,setPinned]=useState<FlowResult|null>(null);
  const [message,setMessage]=useState(""),[fallback,setFallback]=useState("");
  const running=playing&&minute<flowDay&&!reduced;
  useEffect(()=>{if(!running)return;const timer=setInterval(()=>setMinute(t=>Math.min(flowDay,t+15)),450);return()=>clearInterval(timer);},[running]);
  const current=flowAt(result,minute),request=result.requests[Math.min(selected,result.requests.length)-1];
  function update(next:FlowSettings){
    const url=new URL(location.href);url.searchParams.set("flow",encodeFlow(next));
    history.replaceState(null,"",url);window.dispatchEvent(new Event(changed));setPlaying(false);setMessage("");setFallback("");
  }
  const fields:{key:"requests"|"prepareStaff"|"reviewStaff"|"prepareMinutes"|"reviewMinutes"|"rework";min:number;max:number;en:string;zh:string;unit:string}[]=[
    {key:"requests",min:24,max:96,en:"Requests during the day",zh:"当日请求数量",unit:zh?"个":"requests"},
    {key:"prepareStaff",min:1,max:4,en:"Preparation team",zh:"准备团队人数",unit:zh?"人":"people"},
    {key:"reviewStaff",min:1,max:4,en:"Receiving team",zh:"接收团队人数",unit:zh?"人":"people"},
    {key:"prepareMinutes",min:3,max:15,en:"Preparation per visit",zh:"每次准备用时",unit:zh?"分钟":"min"},
    {key:"reviewMinutes",min:5,max:25,en:"Receiving per visit",zh:"每次接收处理用时",unit:zh?"分钟":"min"},
    {key:"rework",min:0,max:50,en:"Assigned full repeat",zh:"指定完整返工比例",unit:"%"},
  ];
  const labels={future:zh?"尚未到达":"Not arrived",done:zh?"已完成":"Completed",working:zh?"处理中":"In service",waiting:zh?"排队中":"Waiting"};
  const stage=(value:string)=>value==="prepare"?(zh?"准备":"Preparation"):(zh?"接收":"Receiving");
  async function share(){
    const url=new URL((zh?"/zh":"")+"/work/service-flow",location.origin);url.searchParams.set("flow",encodeFlow(settings));url.hash="flow-lab-title";
    try{await navigator.clipboard.writeText(url.href);setMessage(zh?"已复制参数链接；固定对照不包含在链接中。":"Settings link copied; the pinned comparison is not included.");setFallback("");}
    catch{setFallback(url.href);setMessage(zh?"可复制下方参数链接。":"Copy the settings link below.");}
  }
  function download(kind:"csv"|"md"){
    const content=kind==="csv"?flowCsv(result):flowMemo(result,locale,pinned);
    try{saveBrowserFile(content,"service-flow-"+locale+"."+kind,kind==="csv"?"text/csv;charset=utf-8":"text/markdown;charset=utf-8");setFallback("");setMessage(zh?"下载文件已生成，请检查浏览器下载列表。":"Download prepared; check your browser’s downloads.");}
    catch{setFallback(content);setMessage(zh?"下载不可用，可复制下方完整内容。":"Download unavailable; copy the complete content below.");}
  }
  const chartMaximum=Math.max(settings.requests,pinned?.settings.requests??0);
  function completionLine(r:FlowResult){
    let count=0;
    const points=["35,155"];
    for(const end of r.requests.map(request=>request.finished).filter(end=>end<=flowDay).sort((a,b)=>a-b)){
      const x=35+end/flowDay*425;
      points.push(x+","+(155-count/chartMaximum*120));
      count++;
      points.push(x+","+(155-count/chartMaximum*120));
    }
    points.push("460,"+(155-count/chartMaximum*120));
    return points.join(" ");
  }
  const comparisonRows=[
    [zh?"480 分钟内完成":"Completed by minute 480",num(result.completed),pinned?num(pinned.completed):""],
    [zh?"480 分钟时未完结":"Unfinished at minute 480",num(result.unfinished),pinned?num(pinned.unfinished):""],
    [zh?"已完结平均历时 / 分钟":"Mean elapsed among completions / min",num(result.averageCompleted),pinned?num(pinned.averageCompleted):""],
    [zh?"未完结平均已历时 / 分钟":"Mean age of unfinished requests / min",num(result.averagePendingAge),pinned?num(pinned.averagePendingAge):""],
    [zh?"整日计划人力成本 / 新币":"Full-day planned labour / S$",num(result.cost),pinned?num(pinned.cost):""],
    [zh?"每个当日完结请求成本 / 新币":"Cost per same-day completion / S$",num(result.costPerCompleted,2),pinned?num(pinned.costPerCompleted,2):""],
    [zh?"恒定人手下清空时点 / 分钟":"Projected clearance at constant staffing / min",num(result.clearAt),pinned?num(pinned.clearAt):""],
  ];
  return <div className={s.lab} id="flow-lab">
    <p className={s.origin}>{zh?"原创虚构练习 · 固定到达序列 · 480 分钟营业日":"ORIGINAL FICTIONAL EXERCISE · FIXED ARRIVALS · 480-MINUTE DAY"}</p>
    {decoded.invalid?<p role="alert">{zh?"链接参数无法读取，已展示默认情境；选择预设即可替换无效参数。":"The settings link is invalid. The default scenario is shown; choose a preset to replace the invalid parameters."}</p>:null}
    <div className={s.presets} role="group" aria-label={zh?"实验预设":"Experiment presets"}>{flowPresets.map(p=><button type="button" disabled={!ready} aria-pressed={encodeFlow(settings)===encodeFlow(p.settings)} key={p.id} onClick={()=>update({...p.settings})}>{p[locale]}</button>)}</div>
    <details className={s.settings} open><summary>{zh?"实验设置":"Experiment settings"}</summary><fieldset><legend>{zh?"只改一个条件，更容易解释差别。":"Change one condition to make the difference easier to explain."}</legend><div className={s.fields}>{fields.map(field=><label key={field.key} htmlFor={"flow-"+field.key}><span>{field[locale]}<output>{settings[field.key]} {field.unit}</output></span><input id={"flow-"+field.key} type="range" min={field.min} max={field.max} step={1} disabled={!ready} value={settings[field.key]} onChange={e=>update({...settings,[field.key]:Number(e.target.value)})}/></label>)}</div><label className={s.pattern}>{zh?"到达节奏":"Arrival pattern"}<select disabled={!ready} value={settings.pattern} onChange={e=>update({...settings,pattern:e.target.value as FlowSettings["pattern"]})}><option value="steady">{zh?"前 7 小时平稳到达":"Steady over the first 7 hours"}</option><option value="burst">{zh?"约一半请求在前 90 分钟到达":"About half arrive in the first 90 minutes"}</option></select></label></fieldset><p>{zh?`共 ${result.repeated} 个请求被指定完整重复“准备—接收”一次。比例向下取整并均匀分配，不是随机抽样。`:`${result.repeated} requests are assigned one complete repeat of preparation and receiving. The count is rounded down and spread evenly; it is not a random sample.`}</p></details>
    <div className={s.dashboard}><div className={s.clock}><span>{zh?"观察时点":"OBSERVATION TIME"}</span><strong>{String(Math.floor(minute/60)).padStart(2,"0")}<i>:</i>{String(minute%60).padStart(2,"0")}</strong><small>{zh?"从营业日开始计时 / 小时:分钟":"ELAPSED FROM OPENING / HOURS:MINUTES"}</small></div>
    <div className={s.transport}><label htmlFor="flow-minute">{zh?"拖动时间，查看当天进展":"Scrub through the day"}<input id="flow-minute" type="range" min={0} max={flowDay} step={15} value={minute} disabled={!ready} onChange={e=>{setMinute(Number(e.target.value));setPlaying(false);}}/></label><div><button type="button" disabled={!ready||reduced} onClick={()=>{if(running)setPlaying(false);else{if(minute>=flowDay)setMinute(0);setPlaying(true);}}}>{running?(zh?"暂停回放":"Pause replay"):(zh?"播放这一天":"Play the day")}</button><button type="button" disabled={!ready||minute>=flowDay} onClick={()=>{setPlaying(false);setMinute(t=>Math.min(flowDay,t+15));}}>{zh?"前进 15 分钟":"Step 15 minutes"}</button><button type="button" disabled={!ready||minute===0} onClick={()=>{setPlaying(false);setMinute(0);}}>{zh?"回到开门时":"Back to opening"}</button></div>{reduced?<p>{zh?"已遵循减少动态效果设置，可拖动或逐步前进。":"Reduced motion is enabled. Scrub or step through the day."}</p>:null}</div></div>
    <div className={s.liveSummary} role="status" aria-live={running?"off":"polite"}>{zh?`第 ${minute} 分钟：已完成 ${current.done}，准备排队 ${current.prepareWaiting}，接收排队 ${current.reviewWaiting}，尚未到达 ${current.future}。`:`Minute ${minute}: ${current.done} completed; ${current.prepareWaiting} waiting for preparation; ${current.reviewWaiting} waiting for receiving; ${current.future} not yet arrived.`}</div>
    <div className={s.stages}>{[
      [zh?"准备团队":"Preparation",settings.prepareStaff,current.prepareWorking,current.prepareWaiting,result.prepareBusy],
      [zh?"接收团队":"Receiving",settings.reviewStaff,current.reviewWorking,current.reviewWaiting,result.reviewBusy],
    ].map(([title,staff,working,waiting,busy])=><div key={title}><p>{title}</p><strong>{waiting}<small>{zh?"等待":"waiting"}</small></strong><span>{zh?`${working} / ${staff} 人正在处理`:`${working} / ${staff} people in service`}</span><div className={s.capacity} aria-hidden="true"><i style={{width:`${Number(working)/Number(staff)*100}%`}}/></div><small>{zh?`整日已用工时占比 ${num(Number(busy)/(Number(staff)*flowDay)*100)}%`:`Whole-day capacity used: ${num(Number(busy)/(Number(staff)*flowDay)*100)}%`}</small></div>)}</div>
<div className={s.chart}><svg viewBox="0 0 480 190" role="img" aria-label={zh?"累计完成请求随时间变化；精确值见下方小时表":"Cumulative completions over time; exact values follow in the hourly table"}>{[0,.5,1].map(share=><g key={share}><line x1="35" x2="460" y1={155-share*120} y2={155-share*120} stroke="currentColor" opacity=".15"/><text x="28" y={160-share*120} textAnchor="end">{Math.round(Math.max(settings.requests,pinned?.settings.requests??0)*share)}</text></g>)}<polyline points={completionLine(result)} stroke="currentColor" strokeWidth="3" fill="none"/>{pinned?<polyline points={completionLine(pinned)} stroke="currentColor" strokeWidth="2" strokeDasharray="7 5" fill="none" opacity=".6"/>:null}<line x1={35+minute/480*425} x2={35+minute/480*425} y1="25" y2="155" stroke="currentColor" strokeDasharray="2 4" opacity=".5"/>{[0,4,8].map(hour=><text key={hour} x={35+hour/8*425} y="181" textAnchor={hour===0?"start":hour===8?"end":"middle"}>{hour}{zh?" 小时":" h"}</text>)}</svg><p>{zh?"实线：当前；虚线：固定对照。阶梯按精确完成时点绘制；竖线为观察时点，纵轴为累计完成数。":"Solid: current. Dashed: pinned. Steps use exact completion times; vertical: observation time. Y-axis: cumulative completions."}</p></div>
    <details className={s.method}><summary>{zh?"查看每小时累计完成数":"Inspect cumulative completions by hour"}</summary><div className={s.tableWrap}><table><caption>{zh?"从开门起算，整点累计完成数":"Cumulative completions at each hour from opening"}</caption><thead><tr><th scope="col">{zh?"小时":"Hour"}</th><th scope="col">{zh?"当前":"Current"}</th>{pinned?<th scope="col">{zh?"固定对照":"Pinned"}</th>:null}</tr></thead><tbody>{Array.from({length:9},(_,hour)=><tr key={hour}><th scope="row">{hour}</th><td>{flowAt(result,hour*60).done}</td>{pinned?<td>{flowAt(pinned,hour*60).done}</td>:null}</tr>)}</tbody></table></div></details>
    <section className={s.requests} aria-labelledby="flow-requests-title"><h3 id="flow-requests-title">{zh?"选一个请求，沿着它走一遍。":"Choose a request. Follow it through."}</h3><p id="flow-grid-help">{zh?"编号方块显示当前状态。点选，或聚焦后用左右键切换；Home / End 跳到首尾。":"Tiles show the current state. Select one, or focus and use left/right arrows; Home / End moves to the first/last request."}</p>
      <div className={s.requestGrid} role="group" aria-label={zh?"请求追踪选择":"Request trace selection"} aria-describedby="flow-grid-help">{result.requests.map(r=>{const at=requestAt(r,minute);return <button type="button" key={r.id} id={"flow-request-"+r.id} disabled={!ready} data-state={at.state} aria-pressed={request.id===r.id} tabIndex={request.id===r.id?0:-1} aria-label={(zh?"请求 ":"Request ")+r.id+": "+labels[at.state]+(at.stage?" / "+stage(at.stage):"")} onClick={()=>{setSelected(r.id);requestAnimationFrame(()=>{document.getElementById("flow-trace")?.scrollIntoView({block:"start",behavior:"instant"});document.getElementById("flow-trace-title")?.focus({preventScroll:true});});}} onKeyDown={e=>{let id=r.id;if(e.key==="ArrowRight")id=Math.min(result.requests.length,id+1);else if(e.key==="ArrowLeft")id=Math.max(1,id-1);else if(e.key==="Home")id=1;else if(e.key==="End")id=result.requests.length;else return;e.preventDefault();setSelected(id);document.getElementById("flow-request-"+id)?.focus();}}><b aria-hidden="true">{at.state==="done"?"✓":at.state==="working"?"▶":at.state==="waiting"?"○":"·"}</b>{r.id}</button>;})}</div>
      <p className={s.legend}>{zh?"✓ 已完成　▶ 处理中　○ 排队中　· 尚未到达":"✓ Completed　▶ In service　○ Waiting　· Not arrived"}</p>
      <div className={s.trace} id="flow-trace"><header><span>{zh?"完整事件记录":"FULL EVENT TRACE"}</span><h4 id="flow-trace-title" tabIndex={-1}>{zh?"请求":"Request"} {request.id.toString().padStart(2,"0")}</h4><p>{zh?`第 ${request.arrival} 分钟到达，第 ${request.finished} 分钟完成；${request.repeat?"完整返工一次":"无返工"}。`:`Arrives at minute ${request.arrival}, finishes at minute ${request.finished}; ${request.repeat?"one full repeat":"no repeat"}.`}</p><p>{zh?"以下保留全程排程，包括观察时点之后的步骤。":"The complete schedule below includes steps after the observation time."}</p></header><ol>{request.visits.map((v,i)=><li key={i}><strong>{stage(v.stage)} · {zh?"第":"cycle"} {v.cycle+1}{zh?"轮":""}</strong><span>{zh?`排队 ${v.ready} → ${v.start}（${v.start-v.ready} 分钟）`:`Wait ${v.ready} → ${v.start} (${v.start-v.ready} min)`}</span><span>{zh?`处理 ${v.start} → ${v.end} · 人员 ${v.worker+1}`:`Service ${v.start} → ${v.end} · worker ${v.worker+1}`}</span></li>)}</ol></div>
    </section>
    <section className={s.dayEnd} aria-labelledby="flow-results-title"><h3 id="flow-results-title">{zh?"回到关门时，比较整天的结果。":"At closing, compare the whole day."}</h3><p>{zh?"下表固定在第 480 分钟。已完结平均历时只包含当天完成的请求，需同时看未完结数量与已历时。":"The table uses minute 480. Mean elapsed time includes only same-day completions; read it alongside unfinished counts and ages."}</p>
    <div className={s.actions}><button type="button" disabled={!ready} onClick={()=>{setPinned(result);setFallback("");setMessage(zh?"已固定当前方案；继续调整可比较同一营业日的结果。":"Current scenario pinned. Change the settings to compare the same day.");}}>{zh?"固定当前方案":"Pin current scenario"}</button>{pinned?<button type="button" onClick={()=>{setPinned(null);setFallback("");setMessage(zh?"已移除对照。":"Comparison removed.");}}>{zh?"移除对照":"Remove comparison"}</button>:null}</div>
    <div className={s.tableWrap}><table><caption>{zh?"关门时点与当日成本口径":"Closing-time results and same-day cost basis"}</caption><thead><tr><th scope="col">{zh?"指标":"Measure"}</th><th scope="col">{zh?"当前":"Current"}</th>{pinned?<th scope="col">{zh?"固定对照":"Pinned"}</th>:null}</tr></thead><tbody>{comparisonRows.map(([title,value,other],i)=><tr key={title}><th scope="row">{title}</th><td data-testid={i===0?"flow-completed":i===1?"flow-unfinished":undefined}>{value}</td>{pinned?<td>{other}</td>:null}</tr>)}</tbody></table></div>
    {pinned?<details className={s.method}><summary>{zh?"固定对照的全部输入":"All pinned inputs"}</summary><dl>{fields.map(field=><div key={field.key}><dt>{field[locale]}</dt><dd>{pinned.settings[field.key]} {field.unit}</dd></div>)}<div><dt>{zh?"到达节奏":"Arrival pattern"}</dt><dd>{pinned.settings.pattern==="steady"?(zh?"平稳":"Steady"):(zh?"开场集中":"Early burst")}</dd></div></dl></details>:null}</section>
    <div className={s.actions}><a href={(zh?"":"/zh")+"/work/service-flow?flow="+encodeFlow(settings)+"#flow-lab-title"}>{zh?"保留参数，用 English 继续":"Keep settings and continue in 中文"}</a><button type="button" disabled={!ready} onClick={()=>void share()}>{zh?"复制当前参数链接":"Copy settings link"}</button><button type="button" disabled={!ready} onClick={()=>download("md")}>{zh?"下载实验记录":"Download experiment notes"}</button><button type="button" disabled={!ready} onClick={()=>download("csv")}>{zh?"导出逐请求 CSV":"Export request trace CSV"}</button></div>
    <p className={s.notice} role="status">{message}</p>{fallback?<label>{zh?"可复制内容":"Copyable content"}<textarea className={s.fallback} readOnly value={fallback} rows={10} onFocus={e=>e.currentTarget.select()}/></label>:null}
    <details className={s.method}><summary>{zh?"模型假设与成本定义":"Model assumptions and cost definition"}</summary><p>{zh?`营业日 480 分钟，请求在前 420 分钟到达。两组人员各自先到先服务、不可中断；指定返工者完整重复一次，不会无限循环。小时单价假设为准备 ${flowRates.prepare} 新币、接收 ${flowRates.review} 新币，按整日人手计费；每个完结请求成本＝整日计划人力成本÷当日完结数。`:`The day is 480 minutes, with arrivals during the first 420. Each team serves its own FIFO queue without interruption. Assigned repeats make one complete second cycle. Fictional hourly rates are S$${flowRates.prepare} for preparation and S$${flowRates.review} for receiving, paid for the full day. Cost per completion = full-day planned labour cost ÷ same-day completions.`}</p><p>{zh?"未计休息、缺勤、技能差异、放弃等待、设备、场地或间接费用。时点相同时先处理完成，再处理新到达，同类按请求编号排序。480 分钟后的排程只展示恒定人手下的积压清空，未计次日费用；这些请求不计入当天完成数。":"Breaks, absences, skill differences, abandonment, equipment, premises and overhead are excluded. At a tie, completions precede new arrivals, then request ID breaks ties. Scheduling after minute 480 only projects clearance at constant staffing, with no next-day cost calculation; those requests do not count as same-day completions."}</p><p>{zh?"链接只含当前参数。固定对照留在当前页面；实验记录包含其全部输入。CSV 是当前方案每一次处理的完整事件表，包含关门后的排程。":"Links contain current settings only. The pinned scenario stays on this page; experiment notes include every pinned input. The CSV records every visit in the current scenario, including projected service after closing."}</p></details>
    <noscript><p>{zh?"默认结果、事件追踪和说明可直接阅读。修改、回放、对照和导出需要 JavaScript。":"Default results, the event trace and explanations are readable directly. Editing, replay, comparison and export need JavaScript."}</p></noscript>
  </div>;
}

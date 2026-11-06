"use client";

import {useState} from "react";
import {useHydrated} from "@/lib/use-hydrated";
import {saveBrowserFile} from "@/lib/browser-download";
import {pilotMemo,pilotPresets,pilotResult,type PilotInputs} from "@/lib/ocbc-pilot";
import type {Locale} from "@/lib/site";
import s from "./ocbc.module.css";

const money=(v:number)=>v.toLocaleString("en-SG",{maximumFractionDigits:1});
export function OcbcPilot({locale}:{locale:Locale}) {
  const zh=locale==="zh",ready=useHydrated();
  const [input,setInput]=useState<PilotInputs>({...pilotPresets[0].inputs});
  const [pinned,setPinned]=useState<PilotInputs|null>(null);
  const [notice,setNotice]=useState(""),[fallback,setFallback]=useState("");
  const result=pilotResult(input),comparison=pinned?pilotResult(pinned):null;
  const fields:{id:"avoided"|"lost"|"service"|"transition"|"customers"|"balances";en:string;zh:string;max:number;step:number;unit:string}[]=[
    {id:"avoided",en:"Avoidable annual expenses",zh:"每年可避免的费用",max:1000,step:10,unit:zh?"千新币 / 年":"S$k / year"},
    {id:"lost",en:"Lost annual customer contribution",zh:"每年损失的客户贡献",max:600,step:10,unit:zh?"千新币 / 年":"S$k / year"},
    {id:"service",en:"Added recurring service costs",zh:"新增持续服务成本",max:600,step:10,unit:zh?"千新币 / 年":"S$k / year"},
    {id:"transition",en:"One-time transition spending",zh:"一次性过渡投入",max:2000,step:50,unit:zh?"千新币":"S$k"},
    {id:"customers",en:"Customer retention",zh:"客户留存率",max:100,step:1,unit:"%"},
    {id:"balances",en:"Balance retention",zh:"余额留存率",max:100,step:1,unit:"%"},
  ];
  const checks=zh?["客户留存 ≥95%","余额留存 ≥95%","服务保持稳定","年度净贡献 >0","一年运营证据已复核"]:["Customers retained ≥95%","Balances retained ≥95%","Service remains stable","Annual contribution >0","One year of evidence reviewed"];
  const minimum=Math.min(0,...result.months.map(p=>p.value),...(comparison?.months.map(p=>p.value)||[]));
  const maximum=Math.max(0,...result.months.map(p=>p.value),...(comparison?.months.map(p=>p.value)||[]));
  const span=Math.max(1,maximum-minimum),y=(v:number)=>190-(v-minimum)/span*150;
  const line=(r:ReturnType<typeof pilotResult>)=>r.months.map(p=>`${32+p.month/36*416},${y(p.value)}`).join(" ");
  function download(){
    const memo=pilotMemo(input,locale,pinned);
    try{saveBrowserFile(memo,"ocbc-pilot-"+locale+".md","text/markdown;charset=utf-8");setFallback("");setNotice(zh?"已生成下载文件；请检查浏览器下载列表。":"Download prepared; check your browser’s downloads.");}
    catch{setFallback(memo);setNotice(zh?"下载不可用，可复制下方完整记录。":"Download is unavailable; copy the complete record below.");}
  }
  return <div className={s.lab} id="ocbc-pilot">
    <div className={s.labIntro}><p className="eyebrow">{zh?"本站新增 / 假设推演":"WEBSITE EXTENSION / HYPOTHETICAL SCENARIOS"}</p>
      <h3>{zh?"费用少了，试点就可以扩大吗？":"Would a saving earn the next stage?"}</h3>
      <p>{zh?"先改变数字，再检查服务条件。首个预设沿用原稿的 470 千新币年度费用代理值与 1,500 千新币过渡预算；客户损失、服务成本和留存率是本站虚构的练习输入。":"Change the economics, then inspect the service conditions. The first preset uses the deck’s S$470k annual expense proxy and S$1,500k transition allowance. Losses, service costs and retention rates are invented exercise inputs."}</p></div>
    <div className={s.presets} role="group" aria-label={zh?"假设情境":"Hypothetical scenarios"}>{pilotPresets.map(p=><button type="button" key={p.id} disabled={!ready} onClick={()=>{setInput({...p.inputs});setNotice("");setFallback("");}}>{p.name[locale]}</button>)}</div>
    <div className={s.labGrid}><fieldset className={s.inputs}><legend>{zh?"调整当前方案":"Adjust the current scenario"}</legend>
      {fields.map(f=><label key={f.id} htmlFor={"ocbc-"+f.id}><span>{f[locale]}<output>{money(input[f.id])} {f.unit}</output></span><input id={"ocbc-"+f.id} type="range" min={f.id==="customers"||f.id==="balances"?90:0} max={f.max} step={f.step} value={input[f.id]} disabled={!ready} onChange={e=>{setInput({...input,[f.id]:Number(e.target.value)});setFallback("");}}/></label>)}
      <label className={s.checkInput}><input type="checkbox" checked={input.stable} disabled={!ready} onChange={e=>{setInput({...input,stable:e.target.checked});setFallback("");}}/>{zh?"在此假设中，接收团队容量与服务稳定性已验证":"In this scenario, receiving-team capacity and service stability are verified"}</label>
      <label className={s.checkInput}><input type="checkbox" checked={input.reviewed} disabled={!ready} onChange={e=>{setInput({...input,reviewed:e.target.checked});setFallback("");}}/>{zh?"在此假设中，一年运营证据已经复核":"In this scenario, one year of operating evidence has been reviewed"}</label>
    </fieldset>
    <div className={s.results}><p className={s.unit}>{zh?"金额：千新币":"AMOUNTS / S$ THOUSANDS"}</p>
      <dl className={s.metrics}><div><dt>{zh?"年度净贡献":"Annual net contribution"}</dt><dd data-testid="pilot-annual">{money(result.annual)}</dd></div><div><dt>{zh?"36 个月累计，扣过渡投入":"36 months, after transition"}</dt><dd data-testid="pilot-cumulative">{money(result.months[36].value)}</dd></div></dl>
      <p className={s.equation}>{money(input.avoided)} − {money(input.lost)} − {money(input.service)} = {money(result.annual)} {zh?"千新币 / 年":"S$k / year"}</p>
      <p>{result.payback===null?(zh?"年度净贡献不为正，恒定条件下无法回收过渡投入。":"Annual contribution is not positive, so transition spending is not recovered under these constant assumptions."):(zh?`简单回收期约 ${money(result.payback)} 个月。${result.payback>36?"超出下图的 36 个月范围。":""}`:`Simple payback: about ${money(result.payback)} months.${result.payback>36?" Beyond the chart’s 36-month horizon.":""}`)}</p>
      <p>{zh?`使年度净贡献为正，客户贡献损失必须低于 ${money(result.lossHeadroom)} 千新币 / 年。`:`For positive annual contribution, customer contribution losses must stay below S$${money(result.lossHeadroom)}k a year.`}{result.lossHeadroom<=0?(zh?"即使没有客户损失，当前费用节省也不足以覆盖新增服务成本。":" Current savings do not cover added service costs even with no customer losses."):""}</p>
      <div className={s.verdict} role="status">{zh?`${result.checks.filter(Boolean).length}/5 项练习条件满足。${result.passes?"可以进入本练习的下一轮评估。":"仍有条件需要补足。"}`:`${result.checks.filter(Boolean).length}/5 exercise conditions met. ${result.passes?"Ready for the next review in this exercise.":"Some conditions still need attention."}`}</div>
      <ul className={s.gates}>{checks.map((label,i)=><li key={label}><b aria-hidden="true">{result.checks[i]?"✓":"○"}</b><span>{label}<small>{result.checks[i]?(zh?"已满足":"Met"):(zh?"未满足":"Unmet")}</small></span></li>)}</ul>
    </div></div>
    <div className={s.chartHeading}><h4>{zh?"过渡投入之后，运营贡献怎样累积？":"How does operating contribution accumulate?"}</h4><p>{zh?"第 0 月支付过渡投入，此后净贡献均匀发生；资产出售现金单独讨论。":"Transition is paid at month 0; net contribution then accrues evenly. Asset-sale cash is considered separately."}</p></div>
    <div className={s.chart}>
      <svg viewBox="0 0 480 222" aria-hidden="true"><line x1="32" x2="448" y1={y(0)} y2={y(0)} stroke="currentColor" opacity=".35" strokeDasharray="3 5"/><polyline points={line(result)} fill="none" stroke="currentColor" strokeWidth="3"/>{comparison?<polyline points={line(comparison)} fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="8 6" opacity=".65"/>:null}<text x="32" y="216">{zh?"第 0 月":"Month 0"}</text><text x="448" y="216" textAnchor="end">{zh?"第 36 月":"Month 36"}</text><text x="448" y={Math.max(18,y(0)-7)} textAnchor="end">0</text></svg>
      <p>{zh?"实线：当前方案；虚线：固定对照（如有）。":"Solid: current scenario. Dashed: pinned comparison, when present."}</p>
    </div>
    <div className={s.tableWrap}><table className={s.comparison}><caption>{zh?"累计运营净贡献，已扣过渡投入（千新币）":"Cumulative operating contribution after transition (S$k)"}</caption><thead><tr><th scope="col">{zh?"月份":"Month"}</th><th scope="col">{zh?"当前":"Current"}</th>{comparison?<th scope="col">{zh?"固定对照":"Pinned"}</th>:null}</tr></thead><tbody>{[0,12,24,36].map(month=><tr key={month}><th scope="row">{month}</th><td>{money(result.months[month].value)}</td>{comparison?<td>{money(comparison.months[month].value)}</td>:null}</tr>)}</tbody></table></div>
    <div className={s.actions}><button type="button" disabled={!ready} onClick={()=>{setPinned({...input});setFallback("");setNotice(zh?"已在本页固定当前方案，继续调整可作对照。":"Current scenario pinned on this page. Change the inputs to compare.");}}>{zh?"固定当前方案作对照":"Pin current scenario"}</button>{pinned?<button type="button" onClick={()=>{setPinned(null);setFallback("");setNotice(zh?"已移除固定对照。":"Pinned comparison removed.");}}>{zh?"移除对照":"Remove comparison"}</button>:null}<button type="button" disabled={!ready} onClick={download}>{zh?"下载完整推演记录":"Download the full rehearsal"}</button></div>
    {pinned?<details className={s.method}><summary>{zh?"查看固定对照的全部假设":"Inspect every pinned assumption"}</summary><dl>{fields.map(f=><div key={f.id}><dt>{f[locale]}</dt><dd>{money(pinned[f.id])} {f.unit}</dd></div>)}<div><dt>{zh?"服务稳定 / 一年证据已复核":"Service stable / year of evidence reviewed"}</dt><dd>{[pinned.stable,pinned.reviewed].map(v=>v?(zh?"是":"Yes"):(zh?"否":"No")).join(" / ")}</dd></div></dl></details>:null}
    <p className={s.notice} role="status">{notice}</p>{fallback?<label>{zh?"可复制的推演记录":"Copyable rehearsal"}<textarea className={s.fallback} readOnly rows={12} value={fallback} onFocus={e=>e.currentTarget.select()}/></label>:null}
    <details className={s.method}><summary>{zh?"计算假设与原稿的关系":"Model assumptions and source relationship"}</summary><p>{zh?"这是本站新增的简化模型：年度净贡献＝可避免费用－客户贡献损失－新增持续服务成本；累计值＝－过渡投入＋年度净贡献×月份÷12。各项按恒定速度发生，未计税、折现、分期实施或流动资金。人员调配只有在费用确实可避免时，才应填入第一项。":"This website extension uses annual contribution = avoidable expenses − lost customer contribution − added recurring service costs. Cumulative value = −transition spending + annual contribution × months ÷12. Amounts accrue at constant rates; tax, discounting, phased implementation and working capital are excluded. Redeployment belongs in avoidable expenses only when expenses can actually be avoided."}</p><p>{zh?"原稿第 7 页提出第 17 个月检查，条件包括至少 95% 的客户与余额留存、服务稳定、净贡献为正。原稿第 4—6 页的 0.47 百万新币仍需费用验证，不能直接当作实现的节省。固定对照只留在当前页面，下载包含全部输入及条件。":"Slide 7 proposes a month-17 review with at least 95% of customers and balances retained, stable service and positive net contribution. The S$0.47m proxy on slides 4–6 still requires expense validation. The pinned comparison lasts on this page; the download includes all inputs and conditions."}</p></details>
    <noscript><p>{zh?"默认假设和计算可直接阅读。调整、固定对照及下载需要 JavaScript。":"Default assumptions and calculations are readable directly. Editing, pinning and downloading need JavaScript."}</p></noscript>
  </div>;
}

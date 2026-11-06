import type {Locale} from "@/lib/site";

export type PilotInputs = {
  avoided: number; lost: number; service: number; transition: number;
  customers: number; balances: number; stable: boolean; reviewed: boolean;
};
// S$ thousands. All presets are website-authored scenarios, not observed bank data.
export const pilotPresets: {id:string;name:Record<Locale,string>;inputs:PilotInputs}[] = [
  {id:"proxy",name:{en:"Start from the proxy",zh:"从原稿代理值出发"},inputs:{avoided:470,lost:100,service:80,transition:1500,customers:97,balances:96,stable:false,reviewed:false}},
  {id:"service",name:{en:"Savings, service unresolved",zh:"有节省，服务待验证"},inputs:{avoided:700,lost:100,service:80,transition:1500,customers:94,balances:98,stable:false,reviewed:true}},
  {id:"review",name:{en:"Conditions satisfied in the example",zh:"示例条件全部满足"},inputs:{avoided:700,lost:100,service:80,transition:1500,customers:97,balances:96,stable:true,reviewed:true}},
];
export function pilotResult(input:PilotInputs) {
  const annual=input.avoided-input.lost-input.service;
  const payback=annual>0?input.transition/(annual/12):null;
  const checks=[input.customers>=95,input.balances>=95,input.stable,annual>0,input.reviewed];
  return {annual,payback,checks,passes:checks.every(Boolean),
    lossHeadroom:input.avoided-input.service,
    months:Array.from({length:37},(_,month)=>({month,value:-input.transition+annual*month/12})),
  };
}
export function pilotMemo(input:PilotInputs,locale:Locale,pinned:PilotInputs|null=null) {
  const zh=locale==="zh";
  const block=(v:PilotInputs,label:string)=>{
    const r=pilotResult(v);
    return [`## ${label}`,zh?"单位：千新币；年度金额。":"Unit: S$ thousands; annual amounts.",
      `${zh?"可避免费用":"Avoidable expenses"}: ${v.avoided}`,
      `${zh?"客户贡献损失":"Lost customer contribution"}: ${v.lost}`,
      `${zh?"新增持续服务成本":"Added recurring service costs"}: ${v.service}`,
      `${zh?"一次性过渡投入":"One-time transition"}: ${v.transition}`,
      `${zh?"年度净贡献":"Annual net contribution"} = ${v.avoided} − ${v.lost} − ${v.service} = ${r.annual}`,
      `${zh?"36 个月累计运营净贡献（扣过渡投入）":"36-month cumulative operating contribution after transition"}: ${r.months[36].value}`,
      `${zh?"简单回收期（月）":"Simple payback (months)"}: ${r.payback===null?(zh?"无法回收":"No payback"):r.payback.toFixed(1)}`,
      `${zh?"客户留存":"Customer retention"}: ${v.customers}%`,
      `${zh?"余额留存":"Balance retention"}: ${v.balances}%`,
      `${zh?"服务稳定":"Service stable"}: ${v.stable}`,
      `${zh?"一年证据已复核":"One year of evidence reviewed"}: ${v.reviewed}`,
      `${zh?"练习条件满足数":"Exercise conditions met"}: ${r.checks.filter(Boolean).length}/5`, ""].join("\n");
  };
  return [zh?"# 两站点试点推演":"# Two-site pilot rehearsal",
    zh?"本站编写的假设练习，非银行实测结果。":"Website-authored hypothetical exercise; no observed bank outcomes.",
    block(input,zh?"当前方案":"Current scenario"),pinned?block(pinned,zh?"固定的对照方案":"Pinned comparison"):"",
    zh?"## 计算口径":"## Model basis",
    zh?"费用、损失和服务成本均按年度恒定发生；过渡投入在第 0 月支付。未计税、折现、资产出售、分期实施和流动资金。代理值不等于已实现费用节省。":"Annual expenses, losses and service costs are held constant; transition is paid at month 0. Tax, discounting, asset sales, phased implementation and working capital are excluded. A proxy does not establish realised expense savings.",
    zh?"原作：OCBC_Group1_Final.pdf，第 4—7 页。第 7 页提出第 17 个月检查；留存、服务和净贡献条件用于组织本练习。本站新增损失、持续服务成本、简单回收期和 A/B 比较。":"Original: OCBC_Group1_Final.pdf, slides 4–7. Slide 7 proposes a month-17 review; its retention, service and contribution conditions structure this exercise. Loss inputs, recurring service costs, simple payback and A/B comparison are website additions.",
    zh?"原稿第 6 页的 0.47 百万新币是损失前的年度费用代理值；第 7 页的过渡预算为 1.5 百万新币。其余预设输入是本站虚构示例。":"The S$0.47m in slide 6 is an annual expense proxy before customer contribution losses; the transition allowance in slide 7 is S$1.5m. Other preset inputs are invented examples.",
    "https://www.ronaldoli.com"+(zh?"/zh":"")+"/work/ocbc#ocbc-pilot-title",
  ].join("\n\n");
}

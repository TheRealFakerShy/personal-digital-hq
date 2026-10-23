import type { Locale } from "@/lib/site";

export const evidenceDecisions = ["outlets", "labour", "products"] as const;
export type EvidenceDecision = typeof evidenceDecisions[number];
export const evidenceKeys = ["context", "rules", "shift-demand", "staff-constraints", "products", "causes", "substitution"] as const;
export type EvidenceKey = typeof evidenceKeys[number];
export type EvidenceState = { decision: EvidenceDecision; present: EvidenceKey[] };
export const defaultEvidenceState = (): EvidenceState => ({ decision: "outlets", present: [] });
type Copy = Record<Locale, string>;
export const evidenceLabels: Record<EvidenceKey, { title: Copy; detail: Copy; question: Copy }> = {
 context: { title:{en:"Local operating context",zh:"门店现场情况"}, detail:{en:"What happened locally, and which constraints apply?",zh:"门店近期发生了什么，现场有哪些限制？"}, question:{en:"Which local conditions could change the proposed intervention?",zh:"哪些现场情况，会改变原本想采取的措施？"} },
 rules: { title:{en:"Agreed management rules",zh:"已确认的管理口径"}, detail:{en:"Thresholds, persistence, peer groups and priorities.",zh:"阈值、持续时间、同类门店与优先级。"}, question:{en:"Who owns the thresholds and priorities, and when are they reviewed?",zh:"阈值与优先级由谁确定，什么时候复核？"} },
 "shift-demand": { title:{en:"Demand by shift",zh:"分时段需求"}, detail:{en:"When customers and work arrive, beyond the weekly total.",zh:"顾客和工作量集中在哪些时段？"}, question:{en:"Does the weekly gap reflect when demand arrives?",zh:"周度效率差距，是否与需求出现的时段有关？"} },
 "staff-constraints": { title:{en:"Staffing constraints",zh:"排班所需条件"}, detail:{en:"Availability, skills, roles and minimum service coverage.",zh:"可到岗时间、技能、岗位与最低服务保障。"}, question:{en:"Which availability, skill and coverage constraints must a roster satisfy?",zh:"排班必须满足哪些到岗、技能与服务保障条件？"} },
 products: { title:{en:"Product-level records",zh:"产品明细"}, detail:{en:"Product sales, waste and margins.",zh:"具体产品的销量、浪费与利润率。"}, question:{en:"Which products account for the waste and margin pattern?",zh:"哪些具体产品，构成了当前的浪费与利润表现？"} },
 causes: { title:{en:"Checks on the causes",zh:"原因核查"}, detail:{en:"Investigate what produced the observed product pattern.",zh:"核实产品表现背后的具体原因。"}, question:{en:"What explains the pattern, and what else could be changed?",zh:"这种表现是什么原因造成的，还有哪些可以调整的环节？"} },
 substitution: { title:{en:"Substitution effects",zh:"替代影响"}, detail:{en:"What customers might choose if a product changes.",zh:"调整产品后，顾客可能转向什么选择？"}, question:{en:"How might changing the product affect other purchases and customer experience?",zh:"调整这款产品，可能怎样影响其他消费和顾客体验？"} },
};
export const evidenceFrames: Record<EvidenceDecision, { title: Copy; aim: Copy; now: Copy; next: Copy; required: readonly EvidenceKey[] }> = {
 outlets:{title:{en:"Prioritise an outlet",zh:"确定优先排查的门店"},aim:{en:"Move from a shortlist to a focused investigation.",zh:"从关注名单，走到具体的现场排查。"},now:{en:"Compare persistent anomalies and peers; explain why an outlet merits investigation.",zh:"比较持续异常与同类门店，说明为什么值得优先调查。"},next:{en:"Discuss a focused intervention trial, its owner and what to check afterwards.",zh:"讨论一项具体的改进试验，明确负责人和后续检查。"},required:["context","rules"]},
 labour:{title:{en:"Discuss labour allocation",zh:"讨论人力怎样安排"},aim:{en:"Move from a weekly efficiency gap to a roster discussion.",zh:"从周度效率差距，走到可以讨论的排班方案。"},now:{en:"Identify a weekly efficiency gap and frame a bounded discussion about hours.",zh:"找出周度效率差距，为工时讨论划定范围。"},next:{en:"Compare roster options against demand, availability, skills and service coverage.",zh:"结合需求、到岗条件、技能与服务保障，比较排班方案。"},required:["context","shift-demand","staff-constraints"]},
 products:{title:{en:"Review a product change",zh:"评估产品调整"},aim:{en:"Move from outlet waste to specific product options.",zh:"从门店浪费，走到具体产品的调整方案。"},now:{en:"Flag unusual outlet waste and request the relevant product evidence.",zh:"标记门店浪费异常，再提出需要补充的产品资料。"},next:{en:"Compare product options, including changes to causes and substitution effects.",zh:"比较产品调整方案，同时考虑原因与替代影响。"},required:["products","causes","substitution"]},
};
export function cleanEvidenceState(input: unknown): EvidenceState | null {
 if(!input||typeof input!=="object"||Array.isArray(input))return null;
 const value=input as EvidenceState;
 if(!evidenceDecisions.includes(value.decision)||!Array.isArray(value.present)||value.present.length>evidenceKeys.length||!value.present.every(key=>evidenceKeys.includes(key))||new Set(value.present).size!==value.present.length)return null;
 return {decision:value.decision,present:evidenceKeys.filter(key=>value.present.includes(key))};
}
export function evidenceResult(state: EvidenceState){const frame=evidenceFrames[state.decision],missing=frame.required.filter(key=>!state.present.includes(key));return {frame,missing,available:frame.required.filter(key=>state.present.includes(key)),stage:missing.length?"investigate" as const:"compare" as const};}
export function evidenceLink(state: EvidenceState){const clean=cleanEvidenceState(state);if(!clean)throw Error("evidence-state");const mask=evidenceKeys.reduce((n,key,index)=>n+(clean.present.includes(key)?2**index:0),0);return "#evidence="+new URLSearchParams({v:"1",d:clean.decision,m:String(mask)});}
export function readEvidenceLink(hash: string): EvidenceState | null {
 if(!hash.startsWith("#evidence=")||hash.length>180)return null;
 const query=new URLSearchParams(hash.slice(10)),keys=["v","d","m"],mask=query.get("m");
 if([...query.keys()].some(key=>!keys.includes(key))||keys.some(key=>query.getAll(key).length!==1)||query.get("v")!=="1"||mask===null||!/^(0|[1-9]\d{0,2})$/.test(mask)||Number(mask)>=2**evidenceKeys.length)return null;
 return cleanEvidenceState({decision:query.get("d"),present:evidenceKeys.filter((_,i)=>(Number(mask)&2**i)!==0)});
}
export function evidenceFields(state: EvidenceState,locale: Locale):[string,string][]{const zh=locale==="zh",result=evidenceResult(state);return [[zh?"决策问题":"Decision question",result.frame.title[locale]],[zh?"本次假设补充的材料":"Assumed additional evidence",evidenceKeys.filter(key=>state.present.includes(key)).map(key=>evidenceLabels[key].title[locale]).join(" / ")||"—"],[zh?"仍需补问":"Still to ask",result.missing.map(key=>evidenceLabels[key].title[locale]).join(" / ")||(zh?"本练习列出的补充材料已齐备":"The listed evidence is present")],[zh?"下一步讨论":"Next discussion",result.stage==="compare"?result.frame.next[locale]:result.frame.now[locale]]];}
export function evidenceBrief(state: EvidenceState,locale: Locale){const zh=locale==="zh",result=evidenceResult(state);return [zh?"LJL / 证据准备单":"LJL / Evidence preparation brief",zh?"网站方法练习；以早期合成门店周度数据为起点，勾选项是假设补充。":"A website method exercise; starts with the early synthetic outlet-week data. Selected additions are assumptions.",...evidenceFields(state,locale).map(([key,value])=>`${key}: ${value}`),zh?"接下来想确认的问题：":"Questions to ask next:",...(result.missing.length?result.missing.map(key=>evidenceLabels[key].question[locale]):[zh?"由谁比较方案、确认试验，并检查实际效果？":"Who will compare the options, authorise a trial and check its effects?"]),"https://www.ronaldoli.com"+(zh?"/zh":"")+"/work/evidence-studio"+evidenceLink(state),""].join("\n\n");}

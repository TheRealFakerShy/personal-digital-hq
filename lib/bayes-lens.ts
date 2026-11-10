import {csvRow} from "./csv-row";
export type BayesState={base:number;hit:number;falseAlarm:number;falseCost:number;missCost:number;target:number;signal:"yes"|"no"};
export const defaultBayes:BayesState={base:2,hit:90,falseAlarm:8,falseCost:5,missCost:30,target:50,signal:"yes"};
export const bayesPresets:BayesState[]=[defaultBayes,{...defaultBayes,base:20,hit:80,falseAlarm:10,falseCost:15,missCost:40},{...defaultBayes,base:40,hit:85,falseAlarm:15,falseCost:20,missCost:50},{...defaultBayes,base:25,hit:70,falseAlarm:20,falseCost:10,missCost:20}];
export const bayesPresetNames={en:["Work · a delivery flag","Gaming · a mechanic cue","F1 · a surface alert","Life · a rain signal"],zh:["工作 · 交付风险提示","游戏 · 机制呼叫","F1 · 路面提示","生活 · 降雨信号"]};
export const bayesPolicyNames={en:["Always respond","Never respond","Respond only with a signal","Respond only without a signal"],zh:["每次都响应","每次都不响应","仅出现提示时响应","仅未出现提示时响应"]};
export const bayesPercent=(value:number|null)=>value===null?"—":`${(value*100).toFixed(2)}%`;
export function validBayes(value:unknown):value is BayesState {
  if(!value||typeof value!=="object")return false;const s=value as BayesState;
  return [s.base,s.hit,s.falseAlarm,s.falseCost,s.missCost].every(n=>Number.isInteger(n)&&n>=0&&n<=100)&&Number.isInteger(s.target)&&s.target>=1&&s.target<=99&&["yes","no"].includes(s.signal);
}
export function bayesResult(state:BayesState){
  if(!validBayes(state))throw Error("invalid-bayes-state");
  const tp=state.base*state.hit,fn=state.base*(100-state.hit),fp=(100-state.base)*state.falseAlarm,tn=(100-state.base)*(100-state.falseAlarm);
  const yes=tp+fp,no=fn+tn;
  const positive=yes?tp/yes:null,negative=no?fn/no:null;
  const selectedTrue=state.signal==="yes"?tp:fn,selectedFalse=state.signal==="yes"?fp:tn,selectedTotal=selectedTrue+selectedFalse;
  const posterior=state.signal==="yes"?positive:negative;
  const actNumerator=selectedFalse*state.falseCost,waitNumerator=selectedTrue*state.missCost;
  const action=selectedTotal===0?null:actNumerator===waitNumerator?"tie":actNumerator<waitNumerator?"respond":"wait";
  const threshold=state.falseCost+state.missCost===0?null:state.falseCost/(state.falseCost+state.missCost);
  const policies=[(fp+tn)*state.falseCost,(tp+fn)*state.missCost,fp*state.falseCost+fn*state.missCost,tn*state.falseCost+tp*state.missCost];
  const best=Math.min(...policies),bestPolicies=policies.flatMap((loss,i)=>loss===best?[i]:[]);
  let allowedFalseAlarm:number|null=null;
  if(tp>0){const prior=state.base/100,target=state.target/100;allowedFalseAlarm=prior===1?1:Math.min(1,prior*(state.hit/100)*(1-target)/(target*(1-prior)));}
  const integerFalseAlarm=allowedFalseAlarm===null?null:Math.min(100,Math.floor(allowedFalseAlarm*100+1e-10));
  return {tp,fn,fp,tn,yes,no,positive,negative,posterior,selectedTrue,selectedFalse,selectedTotal,action,threshold,policies,bestPolicies,best,respondLoss:selectedTotal?actNumerator/selectedTotal:null,waitLoss:selectedTotal?waitNumerator/selectedTotal:null,allowedFalseAlarm,integerFalseAlarm};
}
export function bayesSweep(state:BayesState){return [...new Set([0,1,2,5,10,25,50,75,99,100,state.base])].sort((a,b)=>a-b).map(base=>({base,...bayesResult({...state,base})}));}
export function bayesCurve(state:BayesState){let path="",connected=false;for(let base=0;base<=100;base++){const p=bayesResult({...state,base}).posterior;if(p===null){connected=false;continue;}path+=`${connected?"L":"M"}${60+base*6.2} ${(260-p*220).toFixed(3)}`;connected=true;}return path;}
export function bayesHash(state:BayesState){return "#bayes="+encodeURIComponent(JSON.stringify({v:1,settings:state}));}
export function bayesRecipe(state:BayesState){return JSON.stringify({v:1,settings:state},null,2);}
export function readBayes(raw:string):BayesState|null {if(raw.length>3000)return null;try{const v=JSON.parse(raw.startsWith("#bayes=")?decodeURIComponent(raw.slice(7)):raw);if(v.v!==1||!validBayes(v.settings))return null;const s=v.settings;return {base:s.base,hit:s.hit,falseAlarm:s.falseAlarm,falseCost:s.falseCost,missCost:s.missCost,target:s.target,signal:s.signal};}catch{return null;}}
export function bayesCsv(state:BayesState){const r=bayesResult(state);return [csvRow(["event","signal","expected_count_per_10000","base_percent","hit_percent","false_alarm_percent","false_response_cost","miss_cost","target_percent","selected_signal"]),...[ ["yes","yes",r.tp],["yes","no",r.fn],["no","yes",r.fp],["no","no",r.tn] ].map(row=>csvRow([...row,...[state.base,state.hit,state.falseAlarm,state.falseCost,state.missCost,state.target,state.signal]]))].join("\r\n");}
export function bayesNotes(state:BayesState,zh:boolean,pinned:BayesState|null=null):string {
  const r=bayesResult(state);
  return `# ${zh?"证据透镜":"Bayes Lens"}\n\n${zh?"可编辑参数":"Editable settings"}\n\n${bayesRecipe(state)}\n\n${zh?"每 10,000 例的期望分布":"Expected distribution per 10,000 cases"}\nTP ${r.tp}; FN ${r.fn}; FP ${r.fp}; TN ${r.tn}\n\n${zh?"出现提示后事件概率":"Event probability with a signal"}: ${bayesPercent(r.positive)}\n${zh?"未出现提示后事件概率":"Event probability without a signal"}: ${bayesPercent(r.negative)}\n${zh?"所选情形的响应／不响应平均代价":"Respond / wait mean loss in the selected group"}: ${r.respondLoss??"—"} / ${r.waitLoss??"—"}\n\n`+r.policies.map((loss,i)=>`${bayesPolicyNames[zh?"zh":"en"][i]}: ${loss}`).join("\n")+`\n\n${zh?"以上规则代价均为每 10,000 例的期望总代价，采用任意、统一的示例单位。只计误响应与漏响应；正确响应和正确不响应的代价为零。分布是输入概率下的期望分解，不是观察样本；一次只使用一个二元提示。":"Policy losses are expected totals per 10,000 cases in common illustrative units. Only false responses and missed events incur loss; correct actions cost zero. Counts are an expected decomposition under the inputs, not observed samples. One binary signal is used at a time."}\n`+(pinned?`\n## ${zh?"固定对照":"Pinned reference"}\n\n${bayesNotes(pinned,zh).replace(/^#[^\n]+\n\n/,"")}`:"");
}

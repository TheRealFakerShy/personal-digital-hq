import {scheduleFishingWindows,type SessionPlan} from "@/lib/fishing-session";
import {csvRow} from "@/lib/csv-row";
export const sessionDelays=[0,5,10,20,30] as const;
export type SessionSensitivityCell={delay:number;buffer:number;ready:number;deadline:number;plan:SessionPlan};
export function sessionSensitivity(plan:SessionPlan){
 const buffers=[...new Set([0,5,10,20,30,plan.config.buffer])].sort((a,b)=>a-b),deadline=plan.config.start+plan.config.hours*3600000;
 const cells=buffers.flatMap(buffer=>sessionDelays.map(delay=>{const ready=plan.config.start+delay*60000;return {delay,buffer,ready,deadline,plan:scheduleFishingWindows({...plan.config,buffer},plan.windows,ready)};}));
 return {buffers,delays:sessionDelays,cells,baseline:cells.find(c=>c.delay===0&&c.buffer===plan.config.buffer)!};
}
export function sensitivityChanges(baseline:SessionPlan,alternative:SessionPlan){
 const before=new Set(baseline.visits.map(v=>v.fish)),after=new Set(alternative.visits.map(v=>v.fish));
 return {removed:[...before].filter(id=>!after.has(id)),added:[...after].filter(id=>!before.has(id))};
}
export function sessionSensitivityCsv(cells:readonly SessionSensitivityCell[]){
 return ["# LJL fishing session sensitivity v1; fixed original deadline; each target at most once; environmental windows only; counts are planned targets, not catches",csvRow(["start_utc","deadline_utc","ready_utc","delay_min","preparation_min","attempt_min","target_ids","required_fish","feasible","planned_targets","finish_utc"]),...cells.map(cell=>csvRow([new Date(cell.plan.config.start).toISOString(),new Date(cell.deadline).toISOString(),new Date(cell.ready).toISOString(),cell.delay,cell.buffer,cell.plan.config.attempt,cell.plan.config.fish.join(";"),cell.plan.config.required??"",String(cell.plan.feasible),cell.plan.feasible?cell.plan.visits.length:"",cell.plan.feasible?new Date(cell.plan.finish).toISOString():""]))].join("\r\n")+"\r\n";
}

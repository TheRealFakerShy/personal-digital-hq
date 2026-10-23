import { cleanEvidenceState, evidenceFields, evidenceLink, type EvidenceState } from "@/lib/evidence-studio";
import { cleanCrewState, crewSchedule, crewLink, type CrewState } from "@/lib/delivery-crew";
import { deliverySchedule, deliveryTasks, type DeliveryDurations } from "@/lib/delivery-sequence";
import { pitLink, pitMatrix, pitFutures, planNames, futureNames, validPitState, type PitState } from "@/lib/pit-wall";
import type { Locale } from "@/lib/site";

export const decisionLimit = 60;
export type DecisionSnapshot = { kind: "evidence"; state: EvidenceState } | { kind: "pit-wall"; state: PitState } | { kind: "delivery"; state: DeliveryDurations } | { kind: "delivery-crew"; state: CrewState };
export type DecisionRecord = DecisionSnapshot & { id: string; modelVersion: 1; savedAt: string; reason: string };
export const decisionLabels = { evidence: { en: "Evidence preparation", zh: "证据准备" }, "delivery-crew": { en: "Delivery resource schedule", zh: "交付资源排班" }, "pit-wall": { en: "F1 pit wall", zh: "F1 决策台" }, delivery: { en: "Delivery durations", zh: "交付工期" } };
const stamp = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
export function cleanDecisionRecord(value: unknown): DecisionRecord | null {
  if (!value || typeof value !== "object") return null;
  const item = value as DecisionRecord;
  if (typeof item.id !== "string" || !/^[a-zA-Z0-9-]{1,80}$/.test(item.id) || item.modelVersion !== 1 || !stamp(item.savedAt) || typeof item.reason !== "string" || item.reason.length > 600 || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(item.reason) || !item.state || typeof item.state !== "object" || Array.isArray(item.state)) return null;
  const base = { id: item.id, modelVersion: 1 as const, savedAt: item.savedAt, reason: item.reason };
  try {
    if (item.kind === "evidence") { const state = cleanEvidenceState(item.state); return state ? { ...base, kind: "evidence", state } : null; }
    if (item.kind === "pit-wall" && validPitState(item.state)) return { ...base, kind: "pit-wall", state: { laps: item.state.laps, pit: item.state.pit, plan: item.state.plan, futures: pitFutures.filter(id => item.state.futures.includes(id)) } };
    if (item.kind === "delivery-crew") { const state = cleanCrewState(item.state); return state ? { ...base, kind: "delivery-crew", state } : null; }
    if (item.kind === "delivery") { deliverySchedule(item.state); return { ...base, kind: "delivery", state: Object.fromEntries(deliveryTasks.map(task => [task.id, item.state[task.id]])) as DeliveryDurations }; }
  } catch { return null; }
  return null;
}
export function readDecisionJournal(raw: string | null): DecisionRecord[] {
  if (raw === null) return []; if (raw.length > 300000) throw new Error("size");
  const input: unknown = JSON.parse(raw); if (!Array.isArray(input) || input.length > decisionLimit) throw new Error("format");
  const values = input.map(cleanDecisionRecord); if (values.some(item => !item) || new Set(values.map(item => item!.id)).size !== values.length) throw new Error("record");
  return (values as DecisionRecord[]).sort((a, b) => b.savedAt.localeCompare(a.savedAt) || a.id.localeCompare(b.id));
}
export function decisionHref(record: DecisionRecord, locale: Locale) {
  const prefix = locale === "zh" ? "/zh" : "";
  return record.kind === "evidence" ? prefix + "/work/evidence-studio" + evidenceLink(record.state) : record.kind === "delivery-crew" ? prefix + "/work/service-planning" + crewLink(record.state) : record.kind === "pit-wall" ? prefix + "/formula-1/pit-wall" + pitLink(record.state) : prefix + "/work/service-planning" + deliveryLink(record.state);
}
export function deliveryLink(state: DeliveryDurations) { deliverySchedule(state); return "#delivery=" + new URLSearchParams({ v: "1", ...Object.fromEntries(deliveryTasks.map(task => [task.id, String(state[task.id])])) }); }
export function readDeliveryLink(hash: string): DeliveryDurations | null {
  if (!hash.startsWith("#delivery=") || hash.length > 512) return null;
  const query = new URLSearchParams(hash.slice(10)), keys = ["v", ...deliveryTasks.map(task => task.id)];
  if (query.get("v") !== "1" || [...query.keys()].some(key => !keys.includes(key)) || keys.some(key => query.getAll(key).length !== 1) || deliveryTasks.some(task => !/^\d+$/.test(query.get(task.id)!))) return null;
  const state = Object.fromEntries(deliveryTasks.map(task => [task.id, Number(query.get(task.id))])) as DeliveryDurations;
  try { deliverySchedule(state); return state; } catch { return null; }
}
export function decisionFields(record: DecisionRecord, locale: Locale): [string, string][] {
  const zh = locale === "zh";
  if (record.kind === "evidence") return evidenceFields(record.state, locale);
  if (record.kind === "delivery-crew") return [[zh ? "并行小组数" : "Parallel crews", String(record.state.crews)], [zh ? "排入顺序" : "Scheduling priority", record.state.order.map(id => deliveryTasks.find(task => task.id === id)![locale]).join(" → ")], [zh ? "交付时点（天）" : "Finish (days)", String(crewSchedule(record.state).duration)], ...deliveryTasks.map(task => [task[locale] + (zh ? "（天）" : " (days)"), String(record.state.durations[task.id])] as [string, string])];
  if (record.kind === "delivery") return [[zh ? "交付时点（天）" : "Finish (days)", String(deliverySchedule(record.state).duration)], ...deliveryTasks.map(task => [task[locale] + (zh ? "（天）" : " (days)"), String(record.state[task.id])] as [string, string])];
  const row = pitMatrix(record.state).find(item => item.plan === record.state.plan)!;
  return [[zh ? "剩余圈数" : "Remaining laps", String(record.state.laps)], [zh ? "进站损失（秒）" : "Pit loss (seconds)", String(record.state.pit)], [zh ? "所选方案" : "Selected plan", planNames[record.state.plan][locale]], [zh ? "比较条件" : "Conditions", pitFutures.filter(id => record.state.futures.includes(id)).map(id => futureNames[id][locale]).join(" / ")], [zh ? "最大遗憾值（秒）" : "Maximum regret (seconds)", row.maxRegret.toFixed(2)]];
}
export function decisionReport(records: readonly DecisionRecord[], locale: Locale) {
  const zh = locale === "zh";
  return [zh ? "LJL / 本机决策日志" : "LJL / local decision journal", zh ? "包含你保存的理由，请自行保管。模型结果按第 1 版演示规则计算。" : "Includes saved reasoning. Keep this private. Results use version 1 demonstration rules.", ...records.map(record => ["---", decisionLabels[record.kind][locale], record.savedAt + " / " + record.id, ...decisionFields(record, locale).map(([key, value]) => `${key}: ${value}`), `${zh ? "理由" : "Reason"}: ${record.reason || "—"}`, "https://www.ronaldoli.com" + decisionHref(record, locale)].join("\n")), ""].join("\n\n");
}

import { csvRow } from "@/lib/csv-row";
import type { Locale } from "@/lib/site";

/** New fictional exercise, not the Bon Appétit schedule. Finish-to-start, zero lag. */
export const deliveryTasks = [
  { id: "scope", after: [], days: 2, zh: "确认范围与验收条件", en: "Agree scope and acceptance", owner: { zh: "项目与业务", en: "Project and business" } },
  { id: "interface", after: ["scope"], days: 5, zh: "准备服务界面", en: "Prepare the service interface", owner: { zh: "产品与实施", en: "Product and implementation" } },
  { id: "site", after: ["scope"], days: 3, zh: "准备自提点", en: "Prepare the collection point", owner: { zh: "现场运营", en: "Site operations" } },
  { id: "brief", after: ["scope"], days: 4, zh: "编写操作说明", en: "Write operating instructions", owner: { zh: "服务运营", en: "Service operations" } },
  { id: "test", after: ["interface", "site"], days: 2, zh: "联合验收测试", en: "Run joint acceptance tests", owner: { zh: "测试与业务", en: "Testing and business" } },
  { id: "rehearse", after: ["test", "brief"], days: 2, zh: "演练交接流程", en: "Rehearse the handoff", owner: { zh: "服务与现场", en: "Service and site teams" } },
  { id: "release", after: ["rehearse"], days: 1, zh: "确认交付", en: "Confirm delivery", owner: { zh: "项目负责人", en: "Project owner" } },
] as const;
export type DeliveryTaskId = typeof deliveryTasks[number]["id"];
export type DeliveryDurations = Record<DeliveryTaskId, number>;
export const deliveryBaseline = Object.fromEntries(deliveryTasks.map(task => [task.id, task.days])) as DeliveryDurations;
export const deliveryPresets = [
  { id: "baseline", zh: "原定安排", en: "Baseline", values: deliveryBaseline },
  { id: "site", zh: "自提点晚四天", en: "Site needs four more days", values: { ...deliveryBaseline, site: 7 } },
  { id: "interface", zh: "界面提前两天", en: "Interface two days sooner", values: { ...deliveryBaseline, interface: 3 } },
  { id: "brief", zh: "操作说明需要补写", en: "Instructions need more work", values: { ...deliveryBaseline, brief: 9 } },
] as const;
export function deliverySchedule(input: DeliveryDurations) {
  if (Object.keys(input).length !== deliveryTasks.length || deliveryTasks.some(task => !Number.isInteger(input[task.id]) || input[task.id] < 1 || input[task.id] > 20)) throw new RangeError("Invalid duration");
  const early = new Map<DeliveryTaskId, { start: number; finish: number }>();
  for (const task of deliveryTasks) { const start = Math.max(0, ...task.after.map(id => early.get(id)!.finish)); early.set(task.id, { start, finish: start + input[task.id] }); }
  const duration = Math.max(...[...early.values()].map(row => row.finish));
  const late = new Map<DeliveryTaskId, { start: number; finish: number }>();
  for (const task of [...deliveryTasks].reverse()) {
    const next = deliveryTasks.filter(row => (row.after as readonly string[]).includes(task.id));
    const finish = next.length ? Math.min(...next.map(row => late.get(row.id)!.start)) : duration;
    late.set(task.id, { finish, start: finish - input[task.id] });
  }
  const rows = deliveryTasks.map(task => { const e = early.get(task.id)!, l = late.get(task.id)!; return { ...task, days: input[task.id], start: e.start, finish: e.finish, lateStart: l.start, lateFinish: l.finish, float: l.start - e.start }; });
  return { duration, rows, critical: rows.filter(row => row.float === 0).map(row => row.id) };
}
export function deliveryCsv(input: DeliveryDurations, locale: Locale) {
  const result = deliverySchedule(input);
  return ["# LJL fictional delivery exercise; elapsed days from day zero; no resource levelling", "id,task,duration,early_start,early_finish,late_start,late_finish,total_float,predecessors", ...result.rows.map(row => csvRow([row.id, row[locale], row.days, row.start, row.finish, row.lateStart, row.lateFinish, row.float, row.after.join("|")])), ""].join("\n");
}

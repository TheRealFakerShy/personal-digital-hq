import { deliveryBaseline, deliverySchedule, deliveryTasks, type DeliveryDurations, type DeliveryTaskId } from "@/lib/delivery-sequence";
import { csvRow } from "@/lib/csv-row";
import type { Locale } from "@/lib/site";

/** Seven authored jobs, one interchangeable crew per job, non-preemptive integer days. */
export type CrewState = { durations: DeliveryDurations; crews: number; order: DeliveryTaskId[] };
export const crewOrder = (): DeliveryTaskId[] => deliveryTasks.map(task => task.id);
export const defaultCrewState = (): CrewState => ({ durations: { ...deliveryBaseline }, crews: 2, order: crewOrder() });
export function validCrewOrder(value: unknown): value is DeliveryTaskId[] {
  if (!Array.isArray(value) || value.length !== deliveryTasks.length || new Set(value).size !== value.length || value.some(id => !deliveryTasks.some(task => task.id === id))) return false;
  return deliveryTasks.every(task => task.after.every(id => value.indexOf(id) < value.indexOf(task.id)));
}
export function cleanCrewState(value: unknown): CrewState | null {
  if (!value || typeof value !== "object") return null;
  const state = value as CrewState;
  if (!Number.isInteger(state.crews) || state.crews < 1 || state.crews > 3 || !validCrewOrder(state.order) || !state.durations || typeof state.durations !== "object" || Array.isArray(state.durations)) return null;
  try { deliverySchedule(state.durations); return { crews: state.crews, order: [...state.order], durations: { ...state.durations } }; } catch { return null; }
}
export function crewSchedule(input: CrewState) {
  const state = cleanCrewState(input); if (!state) throw new RangeError("Invalid resource schedule");
  const usage = Array<number>(Object.values(state.durations).reduce((a, b) => a + b, 0)).fill(0), times = new Map<DeliveryTaskId, { start: number; finish: number; ready: number; wait: number }>();
  for (const id of state.order) {
    const task = deliveryTasks.find(task => task.id === id)!, days = state.durations[id], ready = Math.max(0, ...task.after.map(id => times.get(id)!.finish));
    let start = ready;
    while (start + days <= usage.length && usage.slice(start, start + days).some(load => load >= state.crews)) start++;
    if (start + days > usage.length) throw new RangeError("No feasible interval");
    for (let day = start; day < start + days; day++) usage[day]++;
    times.set(id, { ready, start, finish: start + days, wait: start - ready });
  }
  const rows = deliveryTasks.map(task => ({ ...task, days: state.durations[task.id], ...times.get(task.id)! })), duration = Math.max(...rows.map(row => row.finish));
  return { rows, duration, usage: usage.slice(0, duration), lowerBound: deliverySchedule(state.durations).duration };
}
function orders(prefix: DeliveryTaskId[] = []): DeliveryTaskId[][] {
  if (prefix.length === deliveryTasks.length) return [prefix];
  return deliveryTasks.filter(task => !prefix.includes(task.id) && task.after.every(id => prefix.includes(id))).flatMap(task => orders([...prefix, task.id]));
}
const feasibleOrders = orders();
/** Enumerate all precedence-valid priority lists; earliest placement is serial SGS. */
export function bestCrewSchedule(durations: DeliveryDurations, crews: number) {
  const candidates = feasibleOrders.map(order => ({ order: [...order], schedule: crewSchedule({ durations, crews, order }) }));
  const minimum = Math.min(...candidates.map(row => row.schedule.duration)), best = candidates.find(row => row.schedule.duration === minimum)!;
  return { ...best, checked: candidates.length, tiedOrders: candidates.filter(row => row.schedule.duration === minimum).length };
}
export function crewLink(state: CrewState) {
  if (!cleanCrewState(state)) throw new RangeError("Invalid resource schedule");
  return "#crew=" + new URLSearchParams({ v: "1", crews: String(state.crews), order: state.order.join(","), ...Object.fromEntries(deliveryTasks.map(task => [task.id, String(state.durations[task.id])])) });
}
export function readCrewLink(hash: string): CrewState | null {
  if (!hash.startsWith("#crew=") || hash.length > 768) return null;
  const query = new URLSearchParams(hash.slice(6)), keys = ["v", "crews", "order", ...deliveryTasks.map(task => task.id)];
  if (query.get("v") !== "1" || [...query.keys()].some(key => !keys.includes(key)) || keys.some(key => query.getAll(key).length !== 1) || !/^[123]$/.test(query.get("crews")!) || deliveryTasks.some(task => !/^\d+$/.test(query.get(task.id)!))) return null;
  return cleanCrewState({ crews: Number(query.get("crews")), order: query.get("order")!.split(","), durations: Object.fromEntries(deliveryTasks.map(task => [task.id, Number(query.get(task.id))])) });
}
export function crewCsv(state: CrewState, locale: Locale) {
  const schedule = crewSchedule(state);
  return ["# LJL fictional delivery resource exercise v1; not a submitted Bon Appetit schedule", `# interchangeable_crews=${state.crews};non_preemptive;integer_elapsed_days;priority_order=${state.order.join("|")}`, `# precedence_only_lower_bound=${schedule.lowerBound};finish=${schedule.duration};waiting_is_not_total_float`, "id,activity,duration,predecessors,dependency_ready,start,finish,resource_wait", ...schedule.rows.map(row => csvRow([row.id, row[locale], row.days, row.after.join("|"), row.ready, row.start, row.finish, row.wait])), ""].join("\n");
}

import { csvRow } from "./csv-row";
export type LoomTask = { id: string; name: string; days: number; after: string[] };
export type LoomState = { tasks: LoomTask[]; deadline: number | null };
export type LoomRow = LoomTask & { start: number; finish: number; lateStart: number; lateFinish: number; float: number; critical: boolean; level: number };
export const loomIds = "ABCDEFGHIJKL".split("");
export function cloneLoom(s: LoomState): LoomState { return { deadline: s.deadline, tasks: s.tasks.map(t => ({ ...t, after: [...t.after] })) }; }
export function loomPresets(zh: boolean): LoomState[] {
  const names = zh ? ["确认简报", "制作原型", "准备素材", "共同评审", "交接测试", "确认发布"] : ["Agree the brief", "Build a prototype", "Prepare material", "Review together", "Test the handoff", "Confirm release"];
  const base: LoomState = { deadline: 10, tasks: [
    { id: "A", name: names[0], days: 1, after: [] }, { id: "B", name: names[1], days: 3, after: ["A"] }, { id: "C", name: names[2], days: 2, after: ["A"] }, { id: "D", name: names[3], days: 2, after: ["B", "C"] }, { id: "E", name: names[4], days: 2, after: ["D"] }, { id: "F", name: names[5], days: 1, after: ["E"] },
  ] };
  const parallel = cloneLoom(base); parallel.tasks[2].days = 3;
  const milestone = cloneLoom(base); milestone.tasks[5].days = 0;
  return [base, parallel, milestone, { deadline: null, tasks: [{ id: "A", name: zh ? "第一项任务" : "Your first task", days: 1, after: [] }] }];
}
export function loomProblem(value: unknown): { code: "shape" | "task" | "edge" | "cycle"; cycle?: string[] } | null {
  if (!value || typeof value !== "object") return { code: "shape" };
  const s = value as LoomState;
  if (!Array.isArray(s.tasks) || s.tasks.length < 1 || s.tasks.length > 12 || s.deadline !== null && (!Number.isInteger(s.deadline) || s.deadline < 0 || s.deadline > 300)) return { code: "shape" };
  const ids = new Set<string>();
  for (const t of s.tasks) {
    if (!t || !loomIds.includes(t.id) || ids.has(t.id) || typeof t.name !== "string" || !t.name.trim() || Array.from(t.name).length > 80 || /[\x00-\x1f\x7f]/.test(t.name) || !Number.isInteger(t.days) || t.days < 0 || t.days > 20 || !Array.isArray(t.after)) return { code: "task" };
    ids.add(t.id);
  }
  for (const t of s.tasks) if (new Set(t.after).size !== t.after.length || t.after.some(id => !ids.has(id) || id === t.id)) return { code: "edge" };
  const colour = new Map<string, number>(), stack: string[] = [];
  const byId = new Map(s.tasks.map(t => [t.id, t]));
  function visit(id: string): string[] | null {
    if (colour.get(id) === 1) return [...stack.slice(stack.indexOf(id)), id];
    if (colour.get(id) === 2) return null;
    colour.set(id, 1); stack.push(id);
    for (const parent of byId.get(id)!.after) { const found = visit(parent); if (found) return found; }
    stack.pop(); colour.set(id, 2); return null;
  }
  for (const t of s.tasks) { const cycle = visit(t.id); if (cycle) return { code: "cycle", cycle }; }
  return null;
}
export function loomSchedule(state: LoomState) {
  if (loomProblem(state)) throw Error("invalid-project");
  const todo = new Set(state.tasks.map(t => t.id)), ordered: LoomRow[] = [], byId = new Map<string, LoomRow>();
  while (todo.size) {
    const available = state.tasks.filter(t => todo.has(t.id) && t.after.every(id => byId.has(id))).sort((a, b) => a.id.localeCompare(b.id));
    for (const t of available) {
      const start = Math.max(0, ...t.after.map(id => byId.get(id)!.finish)), level = t.after.length ? Math.max(...t.after.map(id => byId.get(id)!.level)) + 1 : 0;
      const row = { ...t, after: [...t.after], start, finish: start + t.days, lateStart: 0, lateFinish: 0, float: 0, critical: false, level };
      ordered.push(row); byId.set(t.id, row); todo.delete(t.id);
    }
  }
  const finish = Math.max(...ordered.map(t => t.finish));
  for (const row of [...ordered].reverse()) {
    const successors = ordered.filter(t => t.after.includes(row.id));
    row.lateFinish = successors.length ? Math.min(...successors.map(t => t.lateStart)) : finish;
    row.lateStart = row.lateFinish - row.days; row.float = row.lateStart - row.start; row.critical = row.float === 0;
  }
  const criticalEdges = ordered.flatMap(row => row.after.filter(id => row.critical && byId.get(id)!.critical && byId.get(id)!.finish === row.start).map(from => ({ from, to: row.id })));
  const paths = new Map<string, number>();
  for (const row of ordered) paths.set(row.id, row.critical ? row.after.length ? criticalEdges.filter(e => e.to === row.id).reduce((sum, e) => sum + (paths.get(e.from) || 0), 0) : 1 : 0);
  const pathCount = ordered.filter(row => !ordered.some(t => t.after.includes(row.id))).reduce((sum, row) => sum + (paths.get(row.id) || 0), 0);
  return { rows: state.tasks.map(t => byId.get(t.id)!), ordered, finish, criticalEdges, pathCount, margin: state.deadline === null ? null : state.deadline - finish };
}
export function loomLayout(rows: LoomRow[]) {
  const positions: Record<string, { x: number; y: number }> = {}; let top = 55;
  for (let level = 0; level <= Math.max(...rows.map(r => r.level)); level++) {
    const group = rows.filter(r => r.level === level).sort((a, b) => a.id.localeCompare(b.id));
    group.forEach((r, i) => { const count = Math.min(3, group.length - Math.floor(i / 3) * 3); positions[r.id] = { x: (750 - (count - 1) * 240) / 2 + i % 3 * 240, y: top + Math.floor(i / 3) * 105 }; }); top += Math.ceil(group.length / 3) * 105;
  }
  return { positions, width: 750, height: top + 10 };
}
export function loomHash(state: LoomState, withNames = false) { return "#loom=" + encodeURIComponent(JSON.stringify({ v: 1, d: state.deadline, t: state.tasks.map(t => [t.id, t.days, t.after]), ...(withNames ? { n: state.tasks.map(t => t.name) } : {}) })); }
export function readLoomHash(hash: string, zh = false): LoomState | null {
  if (!hash.startsWith("#loom=") || hash.length > 16000) return null;
  try { const value = JSON.parse(decodeURIComponent(hash.slice(6))); if (value.v !== 1 || !Array.isArray(value.t) || value.n !== undefined && (!Array.isArray(value.n) || value.n.length !== value.t.length)) return null;
    if (!value.t.every((row: unknown) => Array.isArray(row) && row.length === 3)) return null;
    const state = { deadline: value.d, tasks: value.t.map((t: [string, number, string[]], i: number) => ({ id: t[0], name: value.n?.[i] ?? `${zh ? "任务" : "Task"} ${t[0]}`, days: t[1], after: t[2] })) };
    return loomProblem(state) ? null : cloneLoom(state);
  } catch { return null; }
}
export function loomRecipe(state: LoomState) { return JSON.stringify({ v: 1, project: state }, null, 2); }
export function readLoomRecipe(raw: string): LoomState | null { if (raw.length > 24000) return null; try { const value = JSON.parse(raw); return value.v === 1 && !loomProblem(value.project) ? readLoomHash(loomHash(value.project, true)) : null; } catch { return null; } }
export function loomCsv(state: LoomState) {
  const result = loomSchedule(state);
  return [csvRow(["id", "name", "duration_days", "after", "early_start", "early_finish", "late_start", "late_finish", "total_float", "project_finish", "target_day"]), ...result.rows.map(t => csvRow([t.id, t.name, t.days, t.after.join(" "), t.start, t.finish, t.lateStart, t.lateFinish, t.float, result.finish, state.deadline ?? ""]))].join("\r\n");
}
export function loomNotes(state: LoomState, zh: boolean, pinned: LoomState | null = null): string {
  const r = loomSchedule(state);
  return `# ${zh ? "项目编排台" : "Project Loom"}\n\n${zh ? "最早完工日" : "Earliest finish"}: ${r.finish}\n${zh ? "目标日" : "Target day"}: ${state.deadline ?? "—"}\n${zh ? "关键路径数量" : "Critical path count"}: ${r.pathCount}\n\n` + r.rows.map(t => `${t.id}. ${t.name} / ${t.days} ${zh ? "天" : "days"}; ${zh ? "前置" : "after"}: ${t.after.join(", ") || "—"}; ES ${t.start}, EF ${t.finish}, LS ${t.lateStart}, LF ${t.lateFinish}, ${zh ? "总时差" : "float"} ${t.float}`).join("\n") + `\n\n${zh ? "第 0 天开始；仅完成后开始依赖，零时滞。工期为整数 0–20 天，0 表示里程碑。资源可同时满足所有任务，不处理工作日历、进度实绩或概率。总时差以最早项目完工日回推，目标日单独显示余量。" : "Day-zero start; finish-to-start dependencies, zero lag. Integer durations 0–20 days; zero denotes a milestone. Resources can cover all concurrent work. No work calendars, actual progress or probabilities. Total float is calculated against earliest project finish; target margin is separate."}\n` + (pinned ? `\n## ${zh ? "固定对照" : "Pinned reference"}\n\n${loomNotes(pinned, zh).replace(/^#[^\n]+\n\n/, "")}` : "");
}

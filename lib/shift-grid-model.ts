import { shiftCases, type ShiftCase, type ShiftId } from "./shift-grid";

export type ShiftPlan = readonly (number | null)[];
export type ShiftIssue = { kind: "window" | "closure" | "overlap" | "after" | "before"; other?: number; closure?: number };
export type ShiftSolution = { plan: number[]; finish: number };

export const blankShift = (puzzle: ShiftCase): ShiftPlan => puzzle.tasks.map(() => null);

export function shiftIssue(puzzle: ShiftCase, plan: ShiftPlan, index: number, start: number): ShiftIssue | null {
  const current = puzzle.tasks[index];
  const finish = start + current.duration;
  if (!Number.isInteger(start) || start < current.release || finish > current.due || finish > puzzle.horizon) return { kind: "window" };
  const blocked = puzzle.closures.findIndex(item => current.lane === item.lane && start < item.end && item.start < finish);
  if (blocked !== -1) return { kind: "closure", closure: blocked };
  for (const [other, placed] of plan.entries()) {
    if (other === index || placed === null) continue;
    const task = puzzle.tasks[other];
    const end = placed + task.duration;
    if (current.after.includes(other) && end > start) return { kind: "after", other };
    if (task.after.includes(index) && finish > placed) return { kind: "before", other };
    if (task.lane === current.lane && placed < finish && start < end) return { kind: "overlap", other };
  }
  return null;
}

export function shiftFinish(puzzle: ShiftCase, plan: ShiftPlan) {
  return plan.reduce<number>((latest, start, index) => start === null ? latest : Math.max(latest, start + puzzle.tasks[index].duration), 0);
}

export function shiftStarts(puzzle: ShiftCase, plan: ShiftPlan, index: number, limit = puzzle.horizon) {
  const task = puzzle.tasks[index];
  const last = Math.min(task.due, limit) - task.duration;
  const starts: number[] = [];
  for (let start = task.release; start <= last; start++) {
    if (!shiftIssue(puzzle, plan, index, start)) starts.push(start);
  }
  return starts;
}

export function solveShift(puzzle: ShiftCase, locked: ShiftPlan = blankShift(puzzle)): ShiftSolution | null {
  if (locked.length !== puzzle.tasks.length || locked.some((start, index) => start !== null && shiftIssue(puzzle, locked, index, start))) return null;
  const plan = [...locked];
  const first = Math.max(shiftFinish(puzzle, plan), ...puzzle.tasks.map(task => task.release + task.duration));

  function search(limit: number): boolean {
    let pick = -1;
    let options: number[] = [];
    for (const [index, start] of plan.entries()) {
      if (start !== null) continue;
      const candidates = shiftStarts(puzzle, plan, index, limit);
      if (candidates.length === 0) return false;
      if (pick === -1 || candidates.length < options.length) { pick = index; options = candidates; }
    }
    if (pick === -1) return true;
    for (const start of options) {
      plan[pick] = start;
      if (search(limit)) return true;
    }
    plan[pick] = null;
    return false;
  }

  for (let limit = first; limit <= puzzle.horizon; limit++) {
    if (search(limit)) return { plan: plan as number[], finish: shiftFinish(puzzle, plan) };
  }
  return null;
}

export function encodeShift(id: ShiftId, plan: ShiftPlan) {
  return ["1", id, ...plan.map(value => value === null ? "x" : String(value))].join(".");
}

export function decodeShift(value: string | null): { id: ShiftId; plan: ShiftPlan } | null {
  if (!value || value.length > 60) return null;
  const [version, rawId, ...parts] = value.split(".");
  if (version !== "1" || !Object.hasOwn(shiftCases, rawId)) return null;
  const id = rawId as ShiftId;
  const puzzle = shiftCases[id];
  if (parts.length !== puzzle.tasks.length || parts.some(item => !/^(x|\d{1,2})$/.test(item))) return null;
  const plan = parts.map(item => item === "x" ? null : Number(item));
  return plan.some((start, index) => start !== null && shiftIssue(puzzle, plan, index, start)) ? null : { id, plan };
}

export function shiftCsv(puzzle: ShiftCase, plan: ShiftPlan, locale: "en" | "zh") {
  const quote = (value: string) => '"' + value.replaceAll('"', '""') + '"';
  const rows = puzzle.tasks.map((job, index) => {
    const start = plan[index];
    return [quote(job.title[locale]), quote(puzzle.lanes[job.lane][locale]), start ?? "", start === null ? "" : start + job.duration, job.release, job.due].join(",");
  });
  return ["task,station,start,finish,earliest_start,latest_finish", ...rows].join("\r\n") + "\r\n";
}

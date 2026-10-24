import { fishingWindows, isTimed, windowFish, type FishingWindow, type WindowFish } from "@/lib/fishing-windows";
import { csvRow } from "@/lib/csv-row";
import type { Locale } from "@/lib/site";
export type FishingSession = { start: number; hours: number; attempt: number; buffer: number; fish: number[]; required: number | null };
export type SessionVisit = { fish: number; prepare: number; start: number; end: number; window: FishingWindow };
export type SessionPlan = { config: FishingSession; visits: SessionVisit[]; windows: { fish: number; values: FishingWindow[] }[]; finish: number; feasible: boolean };
export const sessionTargets = windowFish.filter(fish => isTimed(fish));
export const defaultFishingSession = (): FishingSession => ({ start: Date.UTC(2026, 9, 21), hours: 4, attempt: 10, buffer: 5, fish: sessionTargets.filter(fish => fish.kind === "legendary").slice(0, 6).map(fish => fish.id), required: null });
export function cleanFishingSession(value: unknown): FishingSession | null {
  if (!value || typeof value !== "object") return null; const item = value as FishingSession;
  if (!Number.isInteger(item.start) || item.start < Date.UTC(2020, 0, 1) || item.start >= Date.UTC(2100, 0, 1) || item.start % 60000 || ![2, 4, 6, 12].includes(item.hours) || !Number.isInteger(item.attempt) || item.attempt < 1 || item.attempt > 60 || !Number.isInteger(item.buffer) || item.buffer < 0 || item.buffer > 30 || !Array.isArray(item.fish) || item.fish.length < 1 || item.fish.length > 8 || new Set(item.fish).size !== item.fish.length || item.fish.some(id => !sessionTargets.some(fish => fish.id === id)) || item.required !== null && !item.fish.includes(item.required)) return null;
  return { start: item.start, hours: item.hours, attempt: item.attempt, buffer: item.buffer, fish: [...item.fish].sort((a,b) => a-b), required: item.required };
}
export function sessionWindows(fish: WindowFish, start: number, end: number): FishingWindow[] {
  if (!isTimed(fish) || !Number.isFinite(start) || !Number.isFinite(end) || end <= start || end - start > 12 * 3600000) return [];
  const result: FishingWindow[] = []; let cursor = start;
  // fishingWindows returns batches of up to ten. Continue from the last closing
  // time so longer sessions never silently lose later windows.
  while (cursor < end) {
    const batch = fishingWindows(fish, cursor, 10, 1); if (!batch.length) break;
    for (const window of batch) if (window.start < end && window.end > start) result.push({ start: Math.max(start, window.start), end: Math.min(end, window.end) });
    const next = batch.at(-1)!.end; if (next <= cursor || next >= end) break; cursor = next;
  }
  return result;
}
export function planFishingSession(input: FishingSession): SessionPlan {
  const config = cleanFishingSession(input); if (!config) throw new RangeError("Invalid fishing session");
  const end = config.start + config.hours * 3600000;
  const windows = config.fish.map(id => ({ fish: id, values: sessionWindows(windowFish.find(fish => fish.id === id)!, config.start, end) }));
  return scheduleFishingWindows(config, windows);
}
export function scheduleFishingWindows(input: FishingSession, candidates: {fish:number;values:FishingWindow[]}[], readyAt?: number): SessionPlan {
  const config = cleanFishingSession(input); if (!config) throw new RangeError("Invalid fishing session");
  const end = config.start + config.hours * 3600000, attempt = config.attempt * 60000, buffer = config.buffer * 60000;
  const ready=readyAt===undefined?config.start:readyAt;
  if(!Number.isInteger(ready)||ready<config.start||ready>end||ready%60000)throw new RangeError("Invalid ready time");
  if (!Array.isArray(candidates) || candidates.length !== config.fish.length || new Set(candidates.map(row=>row.fish)).size !== candidates.length || candidates.some(row=>!config.fish.includes(row.fish) || !Array.isArray(row.values) || row.values.length>128 || row.values.some(value=>!Number.isFinite(value.start)||!Number.isFinite(value.end)||value.start<config.start||value.end>end||value.end<=value.start))) throw new RangeError("Invalid candidate windows");
  const windows = config.fish.map(id=>({fish:id,values:[...candidates.find(row=>row.fish===id)!.values].sort((a,b)=>a.start-b.start||a.end-b.end)}));
  type State = { finish: number; visits: SessionVisit[] };
  const states = new Map<number, State>([[0, { finish: ready, visits: [] }]]);
  const key = (state: State) => state.visits.map(visit => String(visit.fish).padStart(8, "0")).join("-");
  for (let mask = 0; mask < 1 << windows.length; mask++) {
    const previous = states.get(mask); if (!previous) continue;
    windows.forEach((target, index) => {
      if (mask & 1 << index) return;
      for (const window of target.values) {
        const start = Math.max(window.start, previous.finish + buffer), finish = start + attempt; if (finish > window.end) continue;
        const next: State = { finish, visits: [...previous.visits, { fish: target.fish, prepare: start - buffer, start, end: finish, window }] }, nextMask = mask | 1 << index, old = states.get(nextMask);
        if (!old || next.finish < old.finish || next.finish === old.finish && key(next) < key(old)) states.set(nextMask, next);
        break; // Earliest finish dominates all later placements for this subset.
      }
    });
  }
  const eligible = [...states.values()].filter(state => config.required === null || state.visits.some(visit => visit.fish === config.required)).sort((a,b) => b.visits.length - a.visits.length || a.finish - b.finish || key(a).localeCompare(key(b))), best = eligible[0];
  return { config, windows, visits: best?.visits ?? [], finish: best?.finish ?? ready, feasible: !!best };
}
export function fishingSessionLink(value: FishingSession) {
  const state = cleanFishingSession(value); if (!state) throw new RangeError("Invalid fishing session");
  return "#trip=" + new URLSearchParams({ v: "1", start: new Date(state.start).toISOString(), hours: String(state.hours), attempt: String(state.attempt), buffer: String(state.buffer), fish: state.fish.join(","), required: state.required === null ? "none" : String(state.required) });
}
export function readFishingSessionLink(hash: string): FishingSession | null {
  if (!hash.startsWith("#trip=") || hash.length > 1024) return null;
  const query = new URLSearchParams(hash.slice(6)), keys = ["v", "start", "hours", "attempt", "buffer", "fish", "required"];
  if (query.get("v") !== "1" || [...query.keys()].some(key => !keys.includes(key)) || keys.some(key => query.getAll(key).length !== 1) || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00\.000Z$/.test(query.get("start")!) || !["hours", "attempt", "buffer"].every(key => /^\d+$/.test(query.get(key)!)) || !/^\d+(?:,\d+)*$/.test(query.get("fish")!) || !/^(?:none|\d+)$/.test(query.get("required")!)) return null;
  const start = Date.parse(query.get("start")!); if (!Number.isFinite(start) || new Date(start).toISOString() !== query.get("start")) return null;
  return cleanFishingSession({ start, hours: Number(query.get("hours")), attempt: Number(query.get("attempt")), buffer: Number(query.get("buffer")), fish: query.get("fish")!.split(",").map(Number), required: query.get("required") === "none" ? null : Number(query.get("required")) });
}
export function sessionCsv(plan: SessionPlan, locale: Locale) {
  return ["# LJL fishing session v1; environmental body windows only; not catch probability or full intuition simulation", `# start_utc=${new Date(plan.config.start).toISOString()};hours=${plan.config.hours};attempt_min=${plan.config.attempt};buffer_min=${plan.config.buffer};required=${plan.config.required ?? "none"}`, "fish_id,fish,prepare_utc,attempt_start_utc,attempt_end_utc,window_start_utc,window_end_utc", ...plan.visits.map(visit => { const fish = windowFish.find(fish => fish.id === visit.fish)!; return csvRow([fish.id, locale === "zh" ? fish.zh : fish.name, ...[visit.prepare, visit.start, visit.end, visit.window.start, visit.window.end].map(ms => new Date(ms).toISOString())]); }), ""].join("\n");
}

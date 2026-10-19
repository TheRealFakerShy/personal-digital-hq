import { csvRow } from "@/lib/csv-row";
import { encodeStrategy, strategySeries, type StrategyInputs } from "@/lib/strategy-model";
import type { Locale } from "@/lib/site";

/** Authored tyre responses: assumptions for an experiment, not fitted race data. */
export const pitPlans = ["stay", "attack", "steady"] as const;
export type PitPlan = typeof pitPlans[number];
export const pitFutures = ["clear", "traffic", "fade"] as const;
export type PitFuture = typeof pitFutures[number];
export const planNames = { stay: { zh: "继续留在赛道", en: "Stay out" }, attack: { zh: "换胎，争取前段速度", en: "Stop for early pace" }, steady: { zh: "换胎，争取稳定节奏", en: "Stop for sustained pace" } };
export const futureNames = { clear: { zh: "有利条件", en: "Favourable conditions" }, traffic: { zh: "出站后受阻", en: "Traffic after the stop" }, fade: { zh: "优势衰退更快", en: "Faster loss of advantage" } };
export const pitResponses: Record<PitFuture, Record<Exclude<PitPlan, "stay">, Pick<StrategyInputs, "pace" | "traffic" | "trend">>> = {
  clear: { attack: { pace: 1.6, trend: -.03, traffic: 0 }, steady: { pace: 1.0, trend: .01, traffic: 0 } },
  traffic: { attack: { pace: 1.6, trend: -.03, traffic: .5 }, steady: { pace: 1.0, trend: .01, traffic: .2 } },
  fade: { attack: { pace: 1.6, trend: -.08, traffic: 0 }, steady: { pace: 1.0, trend: -.01, traffic: 0 } },
};
export type PitState = { laps: number; pit: number; futures: PitFuture[]; plan: PitPlan };
export const defaultPitState = (): PitState => ({ laps: 22, pit: 20, futures: [...pitFutures], plan: "attack" });
export function validPitState(value: PitState) {
  return Number.isInteger(value.laps) && value.laps >= 5 && value.laps <= 40 && Number.isFinite(value.pit) && value.pit >= 10 && value.pit <= 35 && Number.isInteger(value.pit * 2) && pitPlans.includes(value.plan) && Array.isArray(value.futures) && value.futures.length > 0 && value.futures.length <= pitFutures.length && new Set(value.futures).size === value.futures.length && value.futures.every(id => pitFutures.includes(id));
}
export function pitInputs(state: PitState, future: PitFuture, plan: Exclude<PitPlan, "stay">): StrategyInputs { return { gap: 3, pit: state.pit, laps: state.laps, ...pitResponses[future][plan] }; }
export function pitMatrix(state: PitState) {
  if (!validPitState(state)) throw new RangeError("Invalid pit-wall state");
  const rows = pitPlans.map(plan => ({ plan, outcomes: state.futures.map(future => ({ future, seconds: plan === "stay" ? 0 : strategySeries(pitInputs(state, future, plan)).at(-1)!.gap - 3 })) }));
  const scores = rows.map(row => {
    const outcomes = row.outcomes.map(cell => ({ ...cell, regret: Math.max(0, cell.seconds - Math.min(...rows.map(other => other.outcomes.find(c => c.future === cell.future)!.seconds))) }));
    return { ...row, outcomes, worst: Math.max(...outcomes.map(cell => cell.seconds)), maxRegret: Math.max(...outcomes.map(cell => cell.regret)) };
  });
  const best = Math.min(...scores.map(row => row.maxRegret));
  return scores.map(row => ({ ...row, recommended: Math.abs(row.maxRegret - best) < 1e-9, dominated: scores.some(other => other.plan !== row.plan && other.outcomes.every((cell, i) => cell.seconds <= row.outcomes[i].seconds + 1e-9) && other.outcomes.some((cell, i) => cell.seconds < row.outcomes[i].seconds - 1e-9)) }));
}
export function pitLink(state: PitState) { if (!validPitState(state)) throw new RangeError("Invalid pit-wall state"); return "#pit=" + new URLSearchParams({ v: "1", laps: String(state.laps), loss: String(state.pit), futures: pitFutures.filter(id => state.futures.includes(id)).join(","), plan: state.plan }); }
export function readPitLink(hash: string): PitState | null {
  if (!hash.startsWith("#pit=") || hash.length > 512) return null;
  const query = new URLSearchParams(hash.slice(5)), keys = ["v", "laps", "loss", "futures", "plan"];
  if ([...query.keys()].some(key => !keys.includes(key)) || keys.some(key => query.getAll(key).length !== 1) || query.get("v") !== "1" || !/^\d+$/.test(query.get("laps")!) || !/^\d+(?:\.5)?$/.test(query.get("loss")!)) return null;
  const state = { laps: Number(query.get("laps")), pit: Number(query.get("loss")), futures: query.get("futures")!.split(",") as PitFuture[], plan: query.get("plan") as PitPlan };
  return validPitState(state) ? state : null;
}
export const pitDeskLink = (state: PitState, future: PitFuture, plan: Exclude<PitPlan, "stay">) => "/formula-1/the-cost-of-a-stop" + encodeStrategy(pitInputs(state, future, plan));
export function pitCsv(state: PitState, locale: Locale) {
  return ["# LJL authored pit-wall assumptions v1; not telemetry, probabilities or race predictions", `# remaining_laps=${state.laps};pit_loss_s=${state.pit};lower_is_better;stay_out_baseline_s=0`, "plan,future,delta_vs_stay_s,regret_s,max_regret_s", ...pitMatrix(state).flatMap(row => row.outcomes.map(cell => csvRow([planNames[row.plan][locale], futureNames[cell.future][locale], Number(cell.seconds.toFixed(6)), Number(cell.regret.toFixed(6)), Number(row.maxRegret.toFixed(6))]))), ""].join("\n");
}

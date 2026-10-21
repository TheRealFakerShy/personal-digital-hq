import { pitMatrix, pitPlans, planNames, validPitState, type PitState } from "@/lib/pit-wall";
import { csvRow } from "@/lib/csv-row";
import type { Locale } from "@/lib/site";
export function pitHorizon(state: PitState) {
  if (!validPitState(state)) throw new RangeError("Invalid pit-wall state");
  return Array.from({ length: 36 }, (_, i) => { const laps = i + 5, matrix = pitMatrix({ ...state, laps }); return { laps, matrix, recommended: matrix.filter(row => row.recommended).map(row => row.plan) }; });
}
export function pitHorizonCsv(state: PitState, locale: Locale) {
  return ["# LJL authored pit-wall assumptions v1; horizon sensitivity, not observed races or probabilities", `# pit_loss_s=${state.pit};conditions=${state.futures.join("|")};current_plan=${state.plan};ties_retained`, "remaining_laps,plan,max_regret_s,recommended,dominated", ...pitHorizon(state).flatMap(row => pitPlans.map(plan => { const result = row.matrix.find(item => item.plan === plan)!; return csvRow([row.laps, planNames[plan][locale], Number(result.maxRegret.toFixed(6)), Number(result.recommended), Number(result.dominated)]); })), ""].join("\n");
}

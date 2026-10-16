import { strategySeries } from "@/lib/strategy-model";

/** Authored stress cases, not probabilities or a reconstruction of a real race. */
export const decisionCases = [
  { id: "clear", traffic: 0, trend: .03 },
  { id: "traffic", traffic: .4, trend: .03 },
  { id: "fade", traffic: 0, trend: -.03 },
] as const;

export function decisionOutcomes(laps: number) {
  return decisionCases.map(condition => {
    const inputs = { gap: 3, pit: 20, pace: 1.1, laps, traffic: condition.traffic, trend: condition.trend };
    const series = strategySeries(inputs);
    return { ...condition, inputs, series, stop: series.at(-1)!.gap, stay: 3 };
  });
}

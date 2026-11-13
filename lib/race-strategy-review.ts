import { csvRow } from "./csv-row";
import { defaultWeekend, raceTrace, readWeekend, stints, stintLaps, tyres, type RaceRow, type Tyre, type Weekend } from "./race-weekend-sim";

export const reviewPath = "/formula-1/strategy-review";
export const stopLaps = [4, 7, 10] as const;

export function completeWeekend(weekend: Weekend): Weekend {
  const calls = Array.from({ length: stints }, (_, index) => weekend.calls[index] ?? { pace: "manage" as const, pit: null });
  return { ...weekend, calls };
}

export function stopAlternatives(weekend: Weekend) {
  const baseline = completeWeekend(weekend);
  const evaluate = (lap: number | null, tyre: Tyre | null) => {
    const candidate = {
      ...baseline,
      calls: baseline.calls.map((call, index) => ({
        ...call, pit: lap === index * stintLaps + 1 ? tyre : null,
      })),
    };
    const rows = raceTrace(candidate);
    const last = rows[rows.length - 1];
    const time = last.cars[last.position - 1].time;
    return { id: tyre ? `${lap}-${tyre}` : "stay", lap, tyre, candidate, rows, time, position: last.position };
  };
  return [evaluate(null, null), ...stopLaps.flatMap(lap => tyres.map(tyre => evaluate(lap, tyre)))]
    .sort((a, b) => a.time - b.time);
}

export function readStrategyReview(search: string) {
  const params = new URLSearchParams(search);
  const plan = params.has("circuit") ? readWeekend(search) : defaultWeekend("metro");
  return { plan: completeWeekend(plan), comparison: params.get("comparison") };
}

export function strategyReviewCsv(plan: Weekend, original: RaceRow[], comparison: RaceRow[]) {
  return [
    csvRow(["scenario", "grid", "lap", "condition", "a_position", "b_position", "a_tyre", "b_tyre", "a_pit", "b_pit", "a_elapsed_s", "b_elapsed_s", "b_minus_a_s"]),
    ...original.map((row, index) => {
      const other = comparison[index];
      const a = row.cars[row.position - 1];
      const b = other.cars[other.position - 1];
      return csvRow([plan.scenario.id, plan.grid, row.lap, row.condition, row.position, other.position, a.tyre, b.tyre,
        row.pit ?? "", other.pit ?? "", a.time.toFixed(3), b.time.toFixed(3), (b.time - a.time).toFixed(3)]);
    }),
  ].join("\r\n");
}

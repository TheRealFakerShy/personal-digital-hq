import { raceTrace, stintLaps, stints, tyres, type Call, type Pace, type Weekend } from "./race-weekend-sim";

export function pitForecast(weekend: Weekend, pace: Pace) {
  const start = weekend.calls.length;
  if (start === 0 || start >= stints) return null;

  const choices = [null, ...tyres];
  const evaluate = (calls: Call[]) => {
    const rows = raceTrace({ ...weekend, calls });
    const next = rows[(start + 1) * stintLaps - 1];
    const finish = rows[rows.length - 1];
    const stops = calls.slice(start).flatMap((call, index) =>
      call.pit ? [{ lap: (start + index) * stintLaps + 1, tyre: call.pit }] : [],
    );
    return { pit: calls[start].pit, time: finish.cars[finish.position - 1].time, position: finish.position, nextPosition: next.position, stops };
  };
  const rank = (a: ReturnType<typeof evaluate>, b: ReturnType<typeof evaluate>) => a.time - b.time || a.stops.length - b.stops.length;
  const branches = choices.map(pit => {
    let plans: Call[][] = [[...weekend.calls, { pace, pit }]];
    for (let index = start + 1; index < stints; index++) {
      plans = plans.flatMap(calls => choices.map(tyre => [...calls, { pace: "manage" as const, pit: tyre }]));
    }
    return plans.map(evaluate);
  });

  // Staying out is the first choice at every window.
  const baseline = branches[0][0];
  const alternatives = branches.map(plans => plans.sort(rank)[0]).sort(rank);
  return { baseline, alternatives, count: branches.reduce((total, plans) => total + plans.length, 0) };
}

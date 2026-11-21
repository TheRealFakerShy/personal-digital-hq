import { csvRow } from "./csv-row";
import { completeWeekend, stopAlternatives } from "./race-strategy-review";
import { defaultWeekend, paces, raceTrace, readWeekend, tyres, type Pace, type Tyre, type Weekend } from "./race-weekend-sim";

export const garagePath = "/formula-1/race-garage";
export const garageCataloguePath = "/api/race-garage.json";

export const garageBriefs = [
  { id: "harbour", budget: 0, en: ["The opening sprint", "Compare a soft-tyre attack with a medium-tyre run under a zero-stop limit."], zh: ["揭幕战冲刺", "锁定零停，比较软胎进攻和中性胎方案。"] },
  { id: "granite", budget: 1, en: ["One stop under pressure", "See which starting compound leaves you the strongest one-stop option in high wear."], zh: ["高磨损下只停一次", "对照不同起步胎，找出高磨损条件下最强的一停方案。"] },
  { id: "metro", budget: 1, en: ["Read the crossover", "Compare starting on slicks with starting on wets before lap-seven rain."], zh: ["雨前该用什么胎", "第 7 圈下雨。对照两种路线：干胎发车后换胎，或一开始就用雨胎。"] },
  { id: "yellow", budget: 2, en: ["A stop before the rain", "Compare the best one-stop and two-stop packages across the safety car and rain."], zh: ["雨前的安全车", "把一停与两停放在一起，检查安全车和降雨之间的取舍。"] },
  { id: "clock", budget: 1, en: ["Restart on fresh rubber", "Find out whether the early safety car makes fresh tyres worth the stop."], zh: ["带着新胎重启", "看看早段安全车带来的进站机会，值不值得用来换新胎。"] },
] as const;

export type GaragePlan = {
  id: string;
  tyre: Tyre;
  pace: Pace;
  candidate: Weekend;
  stops: ReturnType<typeof stopAlternatives>[number]["stops"];
  time: number;
  position: number;
};

export function garagePlans(weekend: Weekend): GaragePlan[] {
  return tyres.flatMap(tyre => paces.flatMap(pace => {
    const base = completeWeekend(weekend);
    base.tyre = tyre;
    base.calls = base.calls.map(call => ({ ...call, pace }));
    return stopAlternatives(base).map(strategy => ({
      id: `${tyre}.${pace}.${strategy.id}`, tyre, pace,
      candidate: strategy.candidate, stops: strategy.stops, time: strategy.time, position: strategy.position,
    }));
  })).sort((a, b) => a.position - b.position || a.time - b.time || a.stops.length - b.stops.length);
}

export function garageSettings(search: string) {
  const params = new URLSearchParams(search);
  const budget = params.get("budget");
  return {
    baseline: params.has("circuit") ? readWeekend(search) : defaultWeekend("yellow"),
    stops: budget && /^[0-3]$/.test(budget) ? Number(budget) : 3,
    tyre: tyres.find(tyre => tyre === params.get("start")),
    pace: paces.find(pace => pace === params.get("pace")),
    planId: params.get("plan"),
  };
}

export function garageBaseline(weekend: Weekend) {
  const candidate = completeWeekend(weekend);
  const rows = raceTrace(candidate);
  const last = rows[rows.length - 1];
  return { candidate, rows, position: last.position, time: last.cars[last.position - 1].time };
}

export function garageCsv(plans: readonly GaragePlan[]) {
  return [
    csvRow(["plan", "circuit", "grid", "start_tyre", "pace", "stops", "position", "elapsed_s"]),
    ...plans.map(plan => csvRow([plan.id, plan.candidate.scenario.id, plan.candidate.grid, plan.tyre, plan.pace,
      plan.stops.map(stop => `${stop.lap}-${stop.tyre}`).join(" / "), plan.position, plan.time.toFixed(3)])),
  ].join("\r\n");
}

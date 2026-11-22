import { csvRow } from "./csv-row";
import { pointsByPlace } from "./race-championship";
import { completeWeekend } from "./race-strategy-review";
import { defaultWeekend, paces, readWeekend, stintLaps, stints, tyres, weekendRaces, weekendSearch, type Call, type RaceRow, type Weekend } from "./race-weekend-sim";
import { weatherScenarios } from "./race-weather-lab";

export const liveRacePath = "/formula-1/live-strategy";
export const liveRaceApi = "/api/live-strategy.json";
export const liveRaceLaps = stints * stintLaps;
export const liveRacePitLaps = Array.from({ length: stints - 1 }, (_, index) => (index + 1) * stintLaps + 1);
export const defaultSeed = "car19";
const scenarios = [
  ...weatherScenarios,
  { id: "short-notice", rain: 3, safety: 0 },
  { id: "rain-at-restart", rain: 6, safety: 4 },
  { id: "mid-race-neutralised", rain: 0, safety: 7 },
  { id: "rain-before-safety", rain: 5, safety: 7 },
  { id: "late-neutralised", rain: 0, safety: 10 },
  { id: "last-lap-shower", rain: 12, safety: 0 },
] as const;

export const liveRaceRules = {
  version: 1,
  laps: liveRaceLaps,
  pitLaps: liveRacePitLaps,
  pointsByPlace,
  scenarioCount: scenarios.length,
  tyres,
  paces,
};

export function readLiveRace(search: string) {
  const params = new URLSearchParams(search);
  const suppliedSeed = params.get("seed")?.trim().toLowerCase();
  const seed = suppliedSeed && /^[a-z0-9-]{1,24}$/.test(suppliedSeed) ? suppliedSeed : defaultSeed;
  let hash = 2166136261;
  for (const char of seed) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  const weather = scenarios[hash % scenarios.length];
  const circuit = weekendRaces[(hash >>> 16) % weekendRaces.length];
  const baseline = completeWeekend(params.has("circuit") ? readWeekend(search) : defaultWeekend(circuit.id));
  const tyre = tyres.find(item => item === params.get("start")) ?? baseline.tyre;
  const rawBudget = params.get("budget");
  const budget = rawBudget && /^[0-3]$/.test(rawBudget) ? Number(rawBudget) : 2;
  const rawCalls = params.get("run") ?? "";
  const calls: Call[] = [];
  let stops = 0;
  if (rawCalls && rawCalls.length <= 200) {
    for (const [index, item] of rawCalls.split(",").slice(0, liveRaceLaps).entries()) {
      const [paceId, pitId, extra] = item.split(".");
      const pace = paces.find(value => value === paceId);
      const pit = tyres.find(value => value === pitId);
      const allowedPit = !pit || (liveRacePitLaps.includes(index + 1) && stops < budget);
      if (!pace || extra !== undefined || (!pit && pitId !== "stay") || !allowedPit) break;
      calls.push({ pace, pit: pit ?? null });
      if (pit) stops++;
    }
  }
  return { seed, weather, baseline, tyre, budget, calls, stops };
}

export type LiveRace = ReturnType<typeof readLiveRace>;

export function liveRaceSearch(state: Pick<LiveRace, "seed" | "baseline" | "tyre" | "budget" | "calls">) {
  const params = new URLSearchParams(weekendSearch(state.baseline));
  params.set("seed", state.seed);
  params.set("start", state.tyre);
  params.set("budget", String(state.budget));
  if (state.calls.length) params.set("run", state.calls.map(call => `${call.pace}.${call.pit ?? "stay"}`).join(","));
  return "?" + params;
}

export function liveRaceCsv(state: LiveRace, rows: readonly RaceRow[], baseline: readonly RaceRow[]) {
  return [
    csvRow(["seed", "circuit", "grid", "lap", "condition", "pace", "tyre", "pit", "wear_pct", "position", "time_s", "baseline_position", "baseline_s"]),
    ...rows.map((row, index) => {
      const car = row.cars[row.position - 1];
      const reference = baseline[index];
      return csvRow([state.seed, state.baseline.scenario.id, state.baseline.grid, row.lap, row.condition,
        state.calls[index].pace, car.tyre, row.pit ?? "", car.wear.toFixed(1), row.position, car.time.toFixed(3),
        reference.position, reference.cars[reference.position - 1].time.toFixed(3)]);
    }),
  ].join("\r\n");
}

export function liveRaceStart(baseline: Weekend, budget: number) {
  return liveRaceSearch({ baseline, budget, tyre: baseline.tyre, calls: [], seed: defaultSeed });
}

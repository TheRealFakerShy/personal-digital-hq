import { csvRow } from "./csv-row";
import { garagePlans, type GaragePlan } from "./race-garage";
import { pointsByPlace } from "./race-championship";
import { completeWeekend } from "./race-strategy-review";
import { raceTrace, type RaceWeather, type Weekend } from "./race-weekend-sim";

export const weatherLabPath = "/formula-1/weather-lab";
export const weatherLabApi = "/api/race-weather-lab.json";
export const weatherScenarios = [
  { id: "dry", en: "Dry throughout", zh: "全程干地", rain: 0, safety: 0 },
  { id: "early", en: "Rain at lap 4", zh: "第 4 圈降雨", rain: 4, safety: 0 },
  { id: "middle", en: "Rain at lap 7", zh: "第 7 圈降雨", rain: 7, safety: 0 },
  { id: "late", en: "Rain at lap 10", zh: "第 10 圈降雨", rain: 10, safety: 0 },
  { id: "restart", en: "Early safety car", zh: "早段安全车", rain: 0, safety: 4 },
  { id: "crossover", en: "Safety car, then rain", zh: "安全车过后降雨", rain: 10, safety: 7 },
] as const;

export const rankings = ["worst", "average", "regret"] as const;
export type Ranking = typeof rankings[number];
export type ScenarioId = typeof weatherScenarios[number]["id"];
type Outcome = { position: number; time: number; points: number };
export type WeatherPlan = GaragePlan & { outcomes: Outcome[] };

export function readWeatherSettings(search: string) {
  const params = new URLSearchParams(search);
  const ids = (params.get("weather") ?? "").slice(0, 80).split(",");
  const selected = weatherScenarios.filter(scenario => ids.includes(scenario.id));
  const rawBudget = params.get("budget");
  return {
    ids: (selected.length ? selected : weatherScenarios).map(scenario => scenario.id),
    budget: rawBudget && /^[0-3]$/.test(rawBudget) ? Number(rawBudget) : 3,
    ranking: rankings.find(value => value === params.get("rank")) ?? "worst",
    plan: params.get("plan"),
  };
}

export function weatherRun(weekend: Weekend, weather: RaceWeather) {
  return raceTrace(completeWeekend(weekend), false, weather);
}

export function weatherResults(weekend: Weekend) {
  return garagePlans(weekend).map(plan => ({
    ...plan,
    outcomes: weatherScenarios.map(weather => {
      const rows = raceTrace(plan.candidate, false, weather);
      const last = rows[rows.length - 1];
      return { position: last.position, time: last.cars[last.position - 1].time, points: pointsByPlace[last.position - 1] };
    }),
  }));
}

export function rankWeatherPlans(plans: readonly WeatherPlan[], ids: readonly ScenarioId[], budget: number, ranking: Ranking) {
  const eligible = plans.filter(plan => plan.stops.length <= budget);
  const indices = weatherScenarios.flatMap((weather, index) => ids.includes(weather.id) ? [index] : []);
  const fastest = indices.map(index => Math.min(...eligible.map(plan => plan.outcomes[index].time)));
  const ranked = eligible.map(plan => {
    const outcomes = indices.map((index, offset) => ({ ...plan.outcomes[index], regret: plan.outcomes[index].time - fastest[offset] }));
    return {
      plan, outcomes,
      worst: Math.min(...outcomes.map(outcome => outcome.points)),
      average: outcomes.reduce((sum, outcome) => sum + outcome.points, 0) / outcomes.length,
      regret: Math.max(...outcomes.map(outcome => outcome.regret)),
    };
  });
  return ranked.sort((a, b) => {
    const primary = ranking === "regret" ? a.regret - b.regret : b[ranking] - a[ranking];
    return primary || b.worst - a.worst || b.average - a.average || a.regret - b.regret || a.plan.stops.length - b.plan.stops.length;
  });
}

export function weatherCsv(ranked: ReturnType<typeof rankWeatherPlans>, ids: readonly ScenarioId[]) {
  return [
    csvRow(["plan", "circuit", "grid", "weather", "position", "points", "time_s", "loss_to_fastest_s", "worst_points", "average_points"]),
    ...ranked.flatMap(row => weatherScenarios.filter(weather => ids.includes(weather.id)).map((weather, index) => {
      const result = row.outcomes[index];
      return csvRow([row.plan.id, row.plan.candidate.scenario.id, row.plan.candidate.grid, weather.id, result.position,
        result.points, result.time.toFixed(3), result.regret.toFixed(3), row.worst, row.average.toFixed(3)]);
    })),
  ].join("\r\n");
}

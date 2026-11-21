import { csvRow } from "./csv-row";
import { raceTrace, readWeekend, stints, weekendDrivers, weekendSearch, type Weekend } from "./race-weekend-sim";

export const championshipPath = "/formula-1/championship";
export const championshipRulesPath = "/api/race-championship.json";
export const championshipStorage = "ljl-race-championship-v1";
export const pointsByPlace = [10, 6, 4, 2] as const;
export const championships = [
  { id: "world", en: "World Tour", zh: "世界巡回赛", rounds: ["harbour", "granite", "metro", "yellow", "clock"] },
  { id: "rain", en: "Rain Cup", zh: "雨战杯", rounds: ["metro", "yellow", "granite"] },
  { id: "restart", en: "Restart Cup", zh: "重启杯", rounds: ["clock", "granite", "harbour"] },
] as const;

export type Championship = { calendar: typeof championships[number]; runs: Weekend[] };

export function readChampionship(search: string): Championship | null {
  const params = new URLSearchParams(search);
  const calendar = championships.find(item => item.id === params.get("cup"));
  const raw = params.get("results") ?? "[]";
  if (!calendar || raw.length > 1000) return null;
  try {
    const results: unknown = JSON.parse(raw);
    if (!Array.isArray(results) || results.length > calendar.rounds.length) return null;
    const runs: Weekend[] = [];
    for (const [index, result] of results.entries()) {
      if (typeof result !== "string") return null;
      const run = readWeekend(result);
      if (run.scenario.id !== calendar.rounds[index] || run.calls.length !== stints || weekendSearch(run) !== result) return null;
      runs.push(run);
    }
    return { calendar, runs };
  } catch { return null; }
}

export function championshipSearch(season: Championship) {
  const params = new URLSearchParams({ cup: season.calendar.id });
  if (season.runs.length) params.set("results", JSON.stringify(season.runs.map(weekendSearch)));
  return "?" + params;
}

export function preserveChampionship(next: string, current: string) {
  const season = readChampionship(current);
  if (!season) return next;
  const params = new URLSearchParams(next);
  new URLSearchParams(championshipSearch(season)).forEach((value, key) => params.set(key, value));
  return "?" + params;
}

export function recordChampionshipRound(season: Championship, weekend: Weekend): Championship | null {
  if (weekend.calls.length !== stints || season.calendar.rounds[season.runs.length] !== weekend.scenario.id) return null;
  return { ...season, runs: [...season.runs, weekend] };
}

export function championshipResults(season: Championship) {
  const results = season.runs.map(run => raceTrace(run).at(-1)!);
  const standings = weekendDrivers.map(car => {
    const finishes = results.map(result => result.cars.findIndex(entry => entry.id === car) + 1);
    const points = finishes.reduce((total, position) => total + pointsByPlace[position - 1], 0);
    const counts = weekendDrivers.map((_, index) => finishes.filter(place => place === index + 1).length);
    return { car, finishes, points, counts };
  }).sort((a, b) => b.points - a.points
    || b.counts[0] - a.counts[0] || b.counts[1] - a.counts[1]
    || b.counts[2] - a.counts[2] || b.counts[3] - a.counts[3]);
  const ranked = standings.map(entry => {
    const rank = standings.findIndex(row => row.points === entry.points && row.counts.every((count, i) => count === entry.counts[i])) + 1;
    return { ...entry, rank };
  });
  return { standings: ranked, results };
}

export function saveChampionship(season: Championship) {
  try {
    localStorage.setItem(championshipStorage, championshipSearch(season));
  } catch { /* The season remains available in its URL. */ }
}

const draftKey = "ljl-race-championship-draft-v1";

export function startChampionship(season: Championship) {
  try {
    localStorage.removeItem(draftKey);
    saveChampionship(season);
  } catch { /* The season remains available in its URL. */ }
}

export function saveChampionshipDraft(season: Championship, run: Weekend) {
  if (season.calendar.rounds[season.runs.length] !== run.scenario.id) return;
  try {
    localStorage.setItem(draftKey, preserveChampionship(weekendSearch(run), championshipSearch(season)));
  } catch { /* The race remains available in its URL. */ }
}

export function championshipDraft(season: Championship, draft: string) {
  const source = readChampionship(draft);
  if (!source || championshipSearch(source) !== championshipSearch(season)) return null;
  const run = readWeekend(draft);
  return run.scenario.id === season.calendar.rounds[season.runs.length] && run.calls.length ? run : null;
}

export function readChampionshipDraft() {
  try { return localStorage.getItem(draftKey) ?? ""; }
  catch { return ""; }
}

export function championshipCsv(season: Championship) {
  const { results } = championshipResults(season);
  return [
    csvRow(["round", "circuit", "position", "car", "points", "elapsed_s"]),
    ...results.flatMap((result, index) => result.cars.map((entry, place) =>
      csvRow([index + 1, season.calendar.rounds[index], place + 1, entry.id, pointsByPlace[place], entry.time.toFixed(3)]),
    )),
  ].join("\r\n");
}

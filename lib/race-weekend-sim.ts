import { csvRow } from "./csv-row";
import { qualifyingLap, qualifyingScenarios, qualifyingSearch, readQualifyingPlan, rivalLap } from "./qualifying-desk";

export const weekendPath = "/formula-1/race-weekend";
export const stints = 4;
export const stintLaps = 3;
export const tyres = ["soft", "medium", "wet"] as const;
export const paces = ["attack", "manage", "save"] as const;
export type Tyre = typeof tyres[number];
export type Pace = typeof paces[number];
export type Call = { pace: Pace; pit: Tyre | null };
export const weekendDrivers = ["19", "07", "27", "62"] as const;
export type Driver = typeof weekendDrivers[number];
type Weather = "dry" | "rain" | "safety";
export type RaceWeather = { rain: number; safety: number };
type RaceCar = { id: Driver; tyre: Tyre; wear: number; time: number };
export type RaceRow = { lap: number; condition: Weather; cars: RaceCar[]; position: number; pit: Tyre | null };
export type Weekend = ReturnType<typeof readWeekend>;

export const weekendRaces = [
  { id: "harbour", rain: 0, safety: 0, pitLoss: 19, tyreLoad: 1, en: "Dry sprint", zh: "干地冲刺" },
  { id: "granite", rain: 0, safety: 7, pitLoss: 21, tyreLoad: 1.4, en: "High wear and a safety car", zh: "高磨损与安全车" },
  { id: "metro", rain: 7, safety: 0, pitLoss: 20, tyreLoad: .9, en: "Rain from lap 7", zh: "第 7 圈降雨" },
  { id: "yellow", rain: 10, safety: 7, pitLoss: 22, tyreLoad: 1.1, en: "Safety car, then rain", zh: "安全车过后降雨" },
  { id: "clock", rain: 0, safety: 4, pitLoss: 18, tyreLoad: 1.15, en: "Early restart", zh: "早段重启" },
] as const;

function scenarioFor(id: string) {
  return weekendRaces.find(race => race.id === id) ?? weekendRaces[0];
}

export function readWeekend(search: string) {
  const { scenario, plan } = readQualifyingPlan(search);
  const params = new URLSearchParams(search);
  const tyre = tyres.find(value => value === params.get("tyre")) ?? "medium";
  const raw = params.get("calls") ?? "";
  const calls: Call[] = [];
  if (raw.length <= 95 && raw.length > 0) {
    for (const part of raw.split(",").slice(0, stints)) {
      const [paceId, pitId, extra] = part.split(".");
      const pace = paces.find(value => value === paceId);
      const pit = tyres.find(value => value === pitId);
      if (!pace || extra !== undefined || (!pit && pitId !== "stay") || (!calls.length && pit)) break;
      calls.push({ pace, pit: pit ?? null });
    }
  }
  return { scenario, plan, tyre, calls, grid: qualifyingLap(scenario, plan).position ?? 4 };
}

export function weekendSearch(state: Pick<Weekend, "scenario" | "plan" | "tyre" | "calls">) {
  const params = new URLSearchParams(qualifyingSearch(state.scenario, state.plan));
  params.set("tyre", state.tyre);
  if (state.calls.length) params.set("calls", state.calls.map(call => call.pace + "." + (call.pit ?? "stay")).join(","));
  return "?" + params;
}

export function defaultWeekend(id: string) {
  const scenario = qualifyingScenarios.find(item => item.id === id) ?? qualifyingScenarios[0];
  return readWeekend(qualifyingSearch(scenario, scenario.opening));
}

export function raceCondition(id: string, lap: number): Weather {
  return conditionAt(scenarioFor(id), lap);
}

export function conditionAt(weather: RaceWeather, lap: number): Weather {
  if (weather.safety && lap >= weather.safety && lap < weather.safety + 2) return "safety";
  return weather.rain && lap >= weather.rain ? "rain" : "dry";
}

const dryPace = { soft: -.95, medium: 0, wet: 4.2 };
const rainPace = { soft: 7.8, medium: 7.1, wet: 1.6 };
const wearRate = { soft: 11, medium: 6, wet: 7 };
const paceDelta = { attack: -.72, manage: 0, save: .64 };
const paceWear = { attack: 1.42, manage: 1, save: .64 };
const rivalPace = { "07": -.29, "27": .12, "62": .35 };

function rivalCall(car: Driver, lap: number, condition: Weather): Call {
  if (condition === "rain") return { pace: "manage", pit: "wet" };
  const stop = car === "07" ? 7 : car === "27" ? 10 : 4;
  return { pace: car === "07" ? "attack" : car === "27" ? "manage" : "save", pit: lap === stop ? "medium" : null };
}

export function raceTrace(weekend: Weekend, reference = false, weather?: RaceWeather) {
  const lapCalls = weekend.calls.flatMap(call => Array.from({ length: stintLaps }, (_, index) => ({
    pace: call.pace, pit: index === 0 ? call.pit : null,
  })));
  return simulateRace(weekend, lapCalls, reference, weather);
}

export function liveRaceTrace(weekend: Weekend, calls: readonly Call[], weather: RaceWeather) {
  return simulateRace(weekend, calls, false, weather);
}

function simulateRace(weekend: Weekend, calls: readonly Call[], reference: boolean, weather?: RaceWeather) {
  const race = scenarioFor(weekend.scenario.id);
  const base = weekend.scenario.base.reduce((total, sector) => total + sector, 0);
  const rivals = [...weekend.scenario.rivals].sort((a, b) => rivalLap(a) - rivalLap(b));
  const order: Driver[] = rivals.map(rival => weekendDrivers.find(driver => driver === rival.car)!);
  order.splice(weekend.grid - 1, 0, "19");
  let cars: RaceCar[] = order.map((id, index) => ({
    id, tyre: id === "19" ? (reference ? "medium" : weekend.tyre) : id === "07" ? "soft" : "medium",
    wear: 0, time: index * .8,
  }));
  const rows: RaceRow[] = [];
  for (let lap = 1; lap <= calls.length; lap++) {
    const condition = conditionAt(weather ?? race, lap);
    const first = (lap - 1) % stintLaps === 0;
    const chosen = calls[lap - 1];
    const safety = condition === "safety";
    let playerPit: Tyre | null = null;
    const nextCars = cars.map(car => {
      const driver = car.id;
      let call = rivalCall(driver, lap, condition);
      if (driver === "19") {
        call = reference
          ? { pace: "manage", pit: first && lap > 1 ? (condition === "rain" ? (car.tyre === "wet" ? null : "wet") : lap === 7 ? "medium" : null) : null }
          : { pace: chosen.pace, pit: lap > 1 ? chosen.pit : null };
      }
      const pit = driver === "19" ? call.pit : (condition === "rain" && car.tyre === "wet" ? null : call.pit);
      const tyre = pit ?? car.tyre;
      const wear = pit ? 0 : car.wear;
      if (driver === "19") playerPit = pit;
      const tyreDelta = (condition === "rain" ? rainPace : dryPace)[tyre];
      const trackLoad = condition === "dry" && tyre === "wet" ? 1.65 : race.tyreLoad;
      const used = safety ? 1 : wearRate[tyre] * paceWear[call.pace] * trackLoad;
      const speed = safety ? base + 27 : base + tyreDelta + wear ** 2 / 1100 + paceDelta[call.pace] + (driver === "19" ? 0 : rivalPace[driver]);
      return { id: driver, tyre, wear: Math.min(100, wear + used), time: car.time + speed + (pit ? race.pitLoss * (safety ? .45 : 1) : 0) };
    });
    nextCars.sort((a, b) => a.time - b.time);
    // The safety car bunches the field. Cars staying out retain their relative order.
    if (safety) {
      const lead = nextCars[0].time;
      nextCars.forEach((car, index) => { car.time = lead + index * .85; });
    }
    cars = nextCars;
    const position = cars.findIndex(car => car.id === "19") + 1;
    rows.push({ lap, condition, cars, position, pit: playerPit });
  }
  return rows;
}

export function weekendCsv(weekend: Weekend, played: RaceRow[], reference: RaceRow[]) {
  return [
    csvRow(["scenario", "grid", "lap", "condition", "position", "gap_s", "elapsed_s", "tyre", "wear_pct", "pit", "reference_position", "reference_elapsed_s"]),
    ...played.map((row, index) => {
      const player = row.cars[row.position - 1];
      const base = reference[index];
      return csvRow([weekend.scenario.id, weekend.grid, row.lap, row.condition, row.position,
        (player.time - row.cars[0].time).toFixed(3), player.time.toFixed(3), player.tyre,
        player.wear.toFixed(1), row.pit ?? "", base.position, base.cars[base.position - 1].time.toFixed(3)]);
    }),
  ].join("\r\n");
}

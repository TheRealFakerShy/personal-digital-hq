import { networks, service, transitStudies, type Incident, type RailLine, type RailNetwork, type TransitStudy } from "./transit-network";

export type TripStop = { station: string; minute: number };
export type Ride = { line: string; board: number; arrive: number; stops: TripStop[] };
export type Journey = { arrive: number; rides: Ride[] };
export type TransitPlan = {
  study: TransitStudy;
  origin: string;
  destination: string;
  start: number;
  stepFree: boolean;
  disrupted: boolean;
  recommendation: "fast" | "simple";
};

type Run = { line: string; stops: readonly string[]; offsets: number[]; starts: number[] };
type Boarding = { index: number; run: Run };

function makeRun(line: RailLine, reverse: boolean, incident?: Incident): Run {
  const stops = reverse ? [...line.stops].reverse() : line.stops;
  const intervals = reverse ? [...line.minutes].reverse() : line.minutes;
  const offsets = [0];
  for (const minutes of intervals) offsets.push(offsets[offsets.length - 1] + minutes);
  const starts: number[] = [];
  const affected = incident?.line === line.id ? incident : undefined;
  for (let time = service.first + line.offset + (reverse ? service.reverseOffset : 0); time <= service.last; time += line.interval) {
    if (!affected || time < affected.from || time >= affected.to) starts.push(time);
    else if (affected.delay !== null) starts.push(time + affected.delay);
  }
  starts.sort((a, b) => a - b);
  return { line: line.id, stops, offsets, starts };
}

export function makeTimetable(network: RailNetwork, incident?: Incident) {
  const boardings = new Map<string, Boarding[]>();
  for (const line of network.lines) {
    for (const reverse of [false, true]) {
      const run = makeRun(line, reverse, incident);
      run.stops.slice(0, -1).forEach((station, index) => {
        const existing = boardings.get(station) ?? [];
        existing.push({ index, run });
        boardings.set(station, existing);
      });
    }
  }
  return { network, boardings };
}

function firstAtOrAfter(times: readonly number[], threshold: number) {
  let low = 0;
  let high = times.length;
  while (low < high) {
    const middle = (low + high) >>> 1;
    if (times[middle] < threshold) low = middle + 1;
    else high = middle;
  }
  return times[low];
}

// One round adds one boarding. With fixed travel and station transfer times,
// the earliest label for a station in each round can catch every train a later label can.
export function routeTransit(timetable: ReturnType<typeof makeTimetable>, plan: Pick<TransitPlan, "origin" | "destination" | "start" | "stepFree">): Journey[] {
  const { network, boardings } = timetable;
  const { origin, destination, start, stepFree } = plan;
  if (origin === destination) return [{ arrive: start, rides: [] }];
  const frontier: Journey[] = [];
  const best = new Map([[origin, start]]);
  let previous = new Map<string, Journey>([[origin, { arrive: start, rides: [] }]]);
  for (let round = 0; round < network.stations.length - 1 && previous.size; round++) {
    const next = new Map<string, Journey>();
    for (const station of network.stations) {
      const arrival = previous.get(station.id);
      const walk = round === 0 ? 0 : stepFree ? station.stepFreeTransfer : station.transfer;
      if (!arrival || walk === null) continue;
      for (const { index, run } of boardings.get(station.id) ?? []) {
        const departure = firstAtOrAfter(run.starts, arrival.arrive + walk - run.offsets[index]);
        if (departure === undefined) continue;
        for (let end = index + 1; end < run.stops.length; end++) {
          const target = run.stops[end];
          const arrive = departure + run.offsets[end];
          if (arrive >= (next.get(target)?.arrive ?? best.get(target) ?? Infinity)) continue;
          const stops = run.stops.slice(index, end + 1).map((id, offset) => ({
            station: id, minute: departure + run.offsets[index + offset],
          }));
          next.set(target, { arrive, rides: [...arrival.rides, { line: run.line, board: stops[0].minute, arrive, stops }] });
        }
      }
    }
    const candidate = next.get(destination);
    if (candidate) frontier.push(candidate);
    for (const [station, journey] of next) best.set(station, journey.arrive);
    previous = next;
  }
  return frontier;
}

export function chooseJourney(frontier: Journey[], recommendation: TransitPlan["recommendation"]) {
  return recommendation === "simple" ? frontier[0] : frontier.at(-1);
}

export function departureSweep(timetable: ReturnType<typeof makeTimetable>, plan: TransitPlan) {
  const start = Math.max(service.earliestEntry, plan.start - 15);
  const end = Math.min(service.latestEntry, plan.start + 15);
  return Array.from({ length: end - start + 1 }, (_, offset) => {
    const minute = start + offset;
    return { minute, arrive: chooseJourney(routeTransit(timetable, { ...plan, start: minute }), plan.recommendation)?.arrive };
  });
}

export function readTransitPlan(search: string): TransitPlan {
  const params = new URLSearchParams(search);
  const study = transitStudies.find(item => item.id === params.get("study")) ?? transitStudies[0];
  const stations = networks[study.network].stations;
  const start = params.get("start") ?? "";
  const station = (name: string, fallback: string) => stations.find(item => item.id === params.get(name))?.id ?? fallback;
  return {
    study,
    origin: station("from", study.origin),
    destination: station("to", study.destination),
    start: /^\d{3,4}$/.test(start) ? Math.min(service.latestEntry, Math.max(service.earliestEntry, Number(start))) : study.start,
    stepFree: params.get("access") === "step-free",
    disrupted: params.get("service") !== "normal",
    recommendation: params.get("route") === "simple" ? "simple" : "fast",
  };
}

export function transitQuery(plan: TransitPlan) {
  const { study, origin, destination, start, stepFree, disrupted, recommendation } = plan;
  const params = new URLSearchParams({ study: study.id });
  if (origin !== study.origin) params.set("from", origin);
  if (destination !== study.destination) params.set("to", destination);
  if (start !== study.start) params.set("start", String(start));
  if (stepFree) params.set("access", "step-free");
  if (!disrupted) params.set("service", "normal");
  if (recommendation === "simple") params.set("route", "simple");
  return "?" + params.toString();
}

export function transitTime(minute: number) {
  const formatted = [Math.floor(minute / 60) % 24, minute % 60].map(value => String(value).padStart(2, "0")).join(":");
  return minute >= 1440 ? formatted + " +1" : formatted;
}

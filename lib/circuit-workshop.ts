import {
  APEX_STEP, advanceApexCar, apexPaceInput, buildApexGeometry, createApex, defaultApex,
  type ApexCar, type ApexGeometry, type ApexInput,
} from "./apex-circuit";

export type CircuitPoint = [number, number];
export type CircuitDesign = { v: 1; kind: "circuit-workshop"; name: string; points: CircuitPoint[] };
export type CircuitIssue = "spacing" | "edge" | "overlap" | "length";
export const circuitBounds = { x: [65, 935], y: [65, 575] } as const;
export const circuitStorageKey = "ljl-circuit-workshop-v1";
export const circuitBestKey = "ljl-circuit-workshop-bests-v1";
export const circuitPresets = [
  { en: "Harbour Loop", zh: "港湾环线", points: [[160, 160], [410, 115], [790, 130], [865, 260], [720, 365], [785, 495], [460, 510], [170, 460], [110, 310]] },
  { en: "Longshore", zh: "长堤", points: [[150, 165], [465, 115], [820, 150], [895, 300], [815, 465], [490, 510], [145, 480], [100, 325]] },
  { en: "Quarry Bend", zh: "采石场弯道", points: [[135, 165], [480, 100], [805, 145], [870, 295], [645, 275], [585, 415], [800, 490], [495, 540], [210, 470], [120, 325]] },
  { en: "Night Switch", zh: "夜色折返", points: [[160, 160], [440, 100], [800, 135], [875, 275], [685, 410], [510, 315], [375, 490], [160, 510], [105, 350]] },
] satisfies { en: string; zh: string; points: CircuitPoint[] }[];

export function circuitPreset(index: number, locale: "en" | "zh"): CircuitDesign {
  const preset = circuitPresets[index];
  return { v: 1, kind: "circuit-workshop", name: preset[locale], points: preset.points.map(([x, y]) => [x, y]) };
}

export function circuitPoint(x: number, y: number): CircuitPoint {
  return [
    Math.round(Math.max(circuitBounds.x[0], Math.min(circuitBounds.x[1], x))),
    Math.round(Math.max(circuitBounds.y[0], Math.min(circuitBounds.y[1], y))),
  ];
}

export function circuitJson(design: CircuitDesign) {
  return JSON.stringify({ v: 1, kind: "circuit-workshop", name: design.name, points: design.points });
}

export function readCircuit(raw: string | null): CircuitDesign | null {
  if (!raw || raw.length > 3000) return null;
  try {
    const value = JSON.parse(raw) as CircuitDesign;
    if (!value || value.v !== 1 || value.kind !== "circuit-workshop" ||
        typeof value.name !== "string" || value.name.length > 36 ||
        !Array.isArray(value.points) || value.points.length < 6 || value.points.length > 14) return null;
    for (const point of value.points) {
      if (!Array.isArray(point) || point.length !== 2 || !point.every(Number.isInteger) ||
          point[0] !== circuitPoint(...point)[0] || point[1] !== circuitPoint(...point)[1]) return null;
    }
    return { v: 1, kind: "circuit-workshop", name: value.name, points: value.points };
  } catch {
    return null;
  }
}

export const circuitHash = (design: CircuitDesign) => "#circuit=" + encodeURIComponent(circuitJson(design));
export const circuitSignature = (points: CircuitPoint[]) => points.map(point => point.join(",")).join(";");

export function readCircuitHash(hash: string) {
  if (!hash.startsWith("#circuit=") || hash.length > 5000) return null;
  try {
    return readCircuit(decodeURIComponent(hash.slice(9)));
  } catch {
    return null;
  }
}

type Sample = ApexGeometry["points"][number];
const side = (a: Sample, b: Sample, c: Sample) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);

function segmentsCross(a: Sample, b: Sample, c: Sample, d: Sample) {
  if (Math.max(a.x, b.x) < Math.min(c.x, d.x) || Math.max(c.x, d.x) < Math.min(a.x, b.x) ||
      Math.max(a.y, b.y) < Math.min(c.y, d.y) || Math.max(c.y, d.y) < Math.min(a.y, b.y)) return false;
  return side(a, b, c) * side(a, b, d) <= 0 && side(c, d, a) * side(c, d, b) <= 0;
}

export function inspectCircuit(points: CircuitPoint[]): { geometry: ApexGeometry; issue: CircuitIssue | null } {
  const geometry = buildApexGeometry(points);
  const { length, points: samples } = geometry;
  const hasShortEdge = points.some(([x, y], i) => {
    const [nextX, nextY] = points[(i + 1) % points.length];
    return Math.hypot(nextX - x, nextY - y) < 55;
  });
  if (hasShortEdge || samples.some(point => !Number.isFinite(point.safe))) return { geometry, issue: "spacing" };
  if (samples.some(point => point.x < 24 || point.x > 976 || point.y < 24 || point.y > 616)) return { geometry, issue: "edge" };
  if (length < 800 || length > 4200) return { geometry, issue: "length" };
  for (let i = 0; i < samples.length; i++) {
    const a = samples[i];
    const b = samples[(i + 1) % samples.length];
    for (let j = i + 2; j < samples.length; j++) {
      if (i === 0 && j === samples.length - 1) continue;
      const c = samples[j];
      const d = samples[(j + 1) % samples.length];
      if (segmentsCross(a, b, c, d)) return { geometry, issue: "overlap" };
      const separation = c.distance - a.distance;
      if (i % 4 === 0 && j % 4 === 0 && Math.min(separation, length - separation) > 115 &&
          (a.x - c.x) ** 2 + (a.y - c.y) ** 2 < 37 ** 2) return { geometry, issue: "overlap" };
    }
  }
  return { geometry, issue: null };
}

export type CircuitLap = { time: number; car: ApexCar; splits: number[] };
export type CircuitTracePoint = { time: number; distance: number; speed: number };
export type CircuitReference = { lap: CircuitLap; trace: CircuitTracePoint[] };
export const circuitTimeLimit = 240;

export function startCircuitLap(): CircuitLap {
  return { time: -3, car: createApex(defaultApex).cars[0], splits: [] };
}

export function stepCircuitLap(lap: CircuitLap, input: ApexInput, geometry: ApexGeometry): CircuitLap {
  if (lap.car.finish !== null || lap.time >= circuitTimeLimit) return lap;
  const time = lap.time + APEX_STEP;
  if (time < 0) return { ...lap, time };
  const car = { ...lap.car, lapTimes: [...lap.car.lapTimes] };
  advanceApexCar(car, input, geometry, 1, time, APEX_STEP - Math.max(0, -lap.time));
  const splits = [...lap.splits];
  for (let sector = splits.length + 1; sector <= 3; sector++) {
    const boundary = sector === 3 ? geometry.length : geometry.length * sector / 3;
    if (car.distance < boundary) break;
    splits.push(sector === 3 ? car.finish! : time - (car.distance - boundary) / car.speed);
  }
  return { time, car, splits };
}

export function circuitReference(geometry: ApexGeometry): CircuitReference {
  let lap = { ...startCircuitLap(), time: 0 };
  const trace: CircuitTracePoint[] = [{ time: 0, distance: 0, speed: 0 }];
  for (let tick = 1; lap.car.finish === null && lap.time < circuitTimeLimit; tick++) {
    lap = stepCircuitLap(lap, apexPaceInput(geometry, lap.car, 2), geometry);
    if (tick % 8 === 0 || lap.car.finish !== null) {
      trace.push({ time: lap.car.finish ?? lap.time, distance: lap.car.distance, speed: lap.car.speed });
    }
  }
  return { lap, trace };
}

export function circuitTraceAt(trace: CircuitTracePoint[], axis: "time" | "distance", value: number): CircuitTracePoint {
  let low = 0;
  let high = trace.length - 1;
  if (value <= trace[low][axis]) return trace[low];
  if (value >= trace[high][axis]) return trace[high];
  while (high - low > 1) {
    const mid = Math.floor((high + low) / 2);
    if (trace[mid][axis] < value) low = mid;
    else high = mid;
  }
  const a = trace[low];
  const b = trace[high];
  const fraction = (value - a[axis]) / (b[axis] - a[axis]);
  return {
    time: a.time + (b.time - a.time) * fraction,
    distance: a.distance + (b.distance - a.distance) * fraction,
    speed: a.speed + (b.speed - a.speed) * fraction,
  };
}

export type CircuitBest = { signature: string; time: number; splits: number[] };

export function readCircuitBests(raw: string | null): CircuitBest[] {
  if (!raw || raw.length > 8000) return [];
  try {
    const bests = JSON.parse(raw) as CircuitBest[];
    if (!Array.isArray(bests)) return [];
    return bests.slice(0, 12).filter(best =>
      best && typeof best.signature === "string" && /^\d{2,3},\d{2,3}(;\d{2,3},\d{2,3}){5,13}$/.test(best.signature) &&
      Number.isFinite(best.time) && best.time > 0 && best.time <= circuitTimeLimit &&
      Array.isArray(best.splits) && best.splits.length === 3 && best.splits[2] === best.time &&
      best.splits.every((time, i) => Number.isFinite(time) && time > (best.splits[i - 1] ?? 0)));
  } catch {
    return [];
  }
}

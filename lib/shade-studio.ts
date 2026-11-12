import { getPosition } from "suncalc";
import { cities } from "./city-observatory";
import { localParts, minuteText, validMeetDate } from "./cross-city-time";
import { csvRow } from "./csv-row";

type Point = readonly [number, number];
type Interval = [number, number];
type Block = { x: number; y: number; w: number; d: number; h: number; roof?: boolean };
export const courtSize = [120, 88] as const;
export const shadeCities = cities;
export const shadeRoutes = [
  { id: "north", en: "North walk", zh: "北侧步道", points: [[6, 30], [113, 30]] },
  { id: "cross", en: "Across the court", zh: "穿过庭院", points: [[6, 44], [48, 44], [72, 49], [113, 49]] },
  { id: "south", en: "South walk", zh: "南侧步道", points: [[6, 60], [113, 60]] },
] as const satisfies readonly { id: string; en: string; zh: string; points: readonly Point[] }[];
export const shadePlans = [
  { id: "arcade", en: "Central canopy", zh: "中庭连廊", height: 5 },
  { id: "tower", en: "South tower", zh: "南侧高楼", height: 24 },
  { id: "pavilion", en: "West pavilion", zh: "西侧凉亭", height: 4 },
] as const;
const existing: readonly Block[] = [
  { x: 13, y: 6, w: 28, d: 19, h: 15 },
  { x: 80, y: 8, w: 26, d: 17, h: 11 },
  { x: 82, y: 66, w: 24, d: 16, h: 10 },
];

export type ShadeState = {
  city: typeof shadeCities[number]["id"];
  date: string;
  minute: number;
  route: typeof shadeRoutes[number]["id"];
  plan: typeof shadePlans[number]["id"];
  height: number;
};
export const shadeDefault: ShadeState = { city: "singapore", date: "2026-03-20", minute: 780, route: "cross", plan: "arcade", height: 5 };
export const shadeTimes = Array.from({ length: 57 }, (_, index) => 360 + index * 15);
export const shadeStudies = [
  { id: "walk", en: "Cover the midday crossing", zh: "给午间穿行留一段阴影", state: shadeDefault },
  { id: "winter", en: "Follow a winter shadow", zh: "跟着北京冬日的长影走", state: { city: "beijing", date: "2026-12-21", minute: 720, route: "north", plan: "tower", height: 24 } },
  { id: "summer", en: "The same block in summer", zh: "同一街区，换成夏天", state: { city: "beijing", date: "2026-06-21", minute: 720, route: "north", plan: "tower", height: 24 } },
  { id: "west", en: "Shade moves before dinner", zh: "傍晚的影子走到哪儿", state: { city: "ithaca", date: "2026-06-21", minute: 1080, route: "south", plan: "pavilion", height: 4 } },
] as const satisfies readonly { id: string; en: string; zh: string; state: ShadeState }[];

export function readShadeState(search: string): ShadeState {
  const p = new URLSearchParams(search);
  const city = shadeCities.find(option => option.id === p.get("city"))?.id ?? shadeDefault.city;
  const route = shadeRoutes.find(option => option.id === p.get("route"))?.id ?? shadeDefault.route;
  const plan = shadePlans.find(option => option.id === p.get("plan")) ?? shadePlans[0];
  const date = p.get("date") ?? "";
  const minute = Number(p.get("minute"));
  const height = Number(p.get("height"));
  return {
    city, route, plan: plan.id, date: validMeetDate(date) ? date : shadeDefault.date,
    minute: shadeTimes.includes(minute) ? minute : shadeDefault.minute,
    height: Number.isInteger(height) && height >= 3 && height <= 32 ? height : plan.height,
  };
}

export function shadeSearch(state: ShadeState) {
  return "?" + new URLSearchParams({
    city: state.city, date: state.date, minute: String(state.minute), route: state.route,
    plan: state.plan, height: String(state.height),
  });
}

export function shadeBlocks(state: Pick<ShadeState, "plan" | "height">) {
  const addition: Record<ShadeState["plan"], Omit<Block, "h">> = {
    arcade: { x: 41, y: 38, w: 35, d: 17, roof: true },
    tower: { x: 47, y: 66, w: 29, d: 16 },
    pavilion: { x: 18, y: 55, w: 25, d: 11, roof: true },
  };
  return { a: existing, b: [...existing, { ...addition[state.plan], h: state.height }] };
}

export function courtFootprint(block: Block): Point[] {
  return [[block.x, block.y], [block.x + block.w, block.y], [block.x + block.w, block.y + block.d], [block.x, block.y + block.d]];
}

const cross = (a: Point, b: Point, c: Point) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const rad = Math.PI / 180;

function hull(points: Point[]) {
  const sorted = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  function half(list: Point[]) {
    const result: Point[] = [];
    for (const point of list) {
      while (result.length > 1 && cross(result[result.length - 2], result[result.length - 1], point) <= 0) result.pop();
      result.push(point);
    }
    return result.slice(0, -1);
  }
  return [...half(sorted), ...half(sorted.reverse())];
}

export function blockShadow(block: Block, altitude: number, azimuth: number): Point[] {
  if (altitude <= 0) return [];
  const footprint = courtFootprint(block);
  const length = block.h / Math.tan(altitude * rad);
  // A 160 m projection exceeds the court's diagonal.
  if (block.roof && length > 160) return [];
  const reach = Math.min(160, length);
  const dx = -Math.sin(azimuth * rad) * reach;
  const dy = Math.cos(azimuth * rad) * reach;
  const projected = footprint.map(([x, y]): Point => [x + dx, y + dy]);
  return block.roof ? projected : hull([...footprint, ...projected]);
}

function clipSegment(start: Point, end: Point, polygon: readonly Point[]): Interval | null {
  let enter = 0;
  let exit = 1;
  for (let i = 0; i < polygon.length; i++) {
    const a = polygon[i];
    const b = polygon[(i + 1) % polygon.length];
    const left = cross(a, b, start);
    const slope = cross(a, b, end) - left;
    if (Math.abs(slope) < 1e-10) {
      if (left < 0) return null;
      continue;
    }
    const crossing = -left / slope;
    if (slope > 0) enter = Math.max(enter, crossing);
    else exit = Math.min(exit, crossing);
    if (enter >= exit) return null;
  }
  return [enter, exit];
}

export function routeShade(path: readonly Point[], polygons: readonly Point[][]) {
  let length = 0;
  let shaded = 0;
  const segments = path.slice(1).map((end, index) => {
    const start = path[index];
    const meters = Math.hypot(end[0] - start[0], end[1] - start[1]);
    length += meters;
    const clips = polygons.flatMap(polygon => {
      const clip = polygon.length ? clipSegment(start, end, polygon) : null;
      return clip ? [clip] : [];
    }).sort((a, b) => a[0] - b[0]);
    const intervals: Interval[] = [];
    for (const clip of clips) {
      const last = intervals.at(-1);
      if (last && clip[0] <= last[1]) last[1] = Math.max(last[1], clip[1]);
      else intervals.push(clip);
    }
    shaded += intervals.reduce((sum, [from, to]) => sum + (to - from) * meters, 0);
    return { start, end, meters, intervals };
  });
  return { length, shaded, share: length ? shaded / length : 0, segments };
}

function shadowFrames(state: Pick<ShadeState, "city" | "date" | "plan" | "height">) {
  const city = shadeCities.find(item => item.id === state.city)!;
  const blocks = shadeBlocks(state);
  const midnight = Date.parse(state.date + "T00:00:00Z");
  return shadeTimes.map(minute => {
    const wall = midnight + minute * 60000;
    const guess = wall - localParts(wall, city.timeZone).offset * 60000;
    const utc = wall - localParts(guess, city.timeZone).offset * 60000;
    const sun = getPosition(new Date(utc), city.latitude, city.longitude);
    const project = (key: "a" | "b") =>
      blocks[key].map(block => blockShadow(block, sun.altitude, sun.azimuth)).filter(shape => shape.length > 0);
    return { minute, ...sun, daylight: sun.altitude > 0, a: project("a"), b: project("b") };
  });
}

function measureWalk(frames: ReturnType<typeof shadowFrames>, path: readonly Point[]) {
  return frames.map(({ a, b, ...sun }) => ({
    ...sun,
    a: { polygons: a, ...routeShade(path, a) },
    b: { polygons: b, ...routeShade(path, b) },
  }));
}

export function shadeDay(state: ShadeState) {
  const route = shadeRoutes.find(item => item.id === state.route)!;
  return measureWalk(shadowFrames(state), route.points);
}

export function shadeRouteDays(state: Pick<ShadeState, "city" | "date" | "plan" | "height">) {
  const frames = shadowFrames(state);
  return shadeRoutes.map(route => ({ route, day: measureWalk(frames, route.points) }));
}

export function shadeCsv(state: ShadeState, day: ReturnType<typeof shadeDay>) {
  return [
    csvRow(["city", "date", "local_time", "route", "addition", "height_m", "sun_altitude_deg", "sun_azimuth_deg", "path_m", "A_shaded_m", "B_shaded_m"]),
    ...day.map(row => csvRow([
      state.city, state.date, minuteText(row.minute), state.route, state.plan, state.height,
      Number(row.altitude.toFixed(3)), Number(row.azimuth.toFixed(3)), Number(row.a.length.toFixed(2)),
      row.daylight ? row.a.shaded.toFixed(2) : "", row.daylight ? row.b.shaded.toFixed(2) : "",
    ])),
  ].join("\r\n");
}

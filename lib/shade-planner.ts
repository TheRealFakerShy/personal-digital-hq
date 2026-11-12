import { csvRow } from "./csv-row";
import { minuteText } from "./cross-city-time";
import { shadeSearch, type ShadeState } from "./shade-studio";

export const departureBands = [
  { id: "day", en: "All day", zh: "全天", from: 360, to: 1200 },
  { id: "morning", en: "Morning", zh: "早晨", from: 420, to: 600 },
  { id: "noon", en: "Midday", zh: "午间", from: 660, to: 840 },
  { id: "afternoon", en: "Afternoon", zh: "下午", from: 900, to: 1080 },
  { id: "evening", en: "Evening", zh: "傍晚", from: 1020, to: 1200 },
] as const;
export const departureFlex = [15, 30, 45, 60, 90] as const;

export type DeparturePreference = {
  light: "shade" | "sun";
  cover: number;
  flex: typeof departureFlex[number];
  band: typeof departureBands[number]["id"];
};

export const defaultDeparture: DeparturePreference = { light: "shade", cover: 20, flex: 30, band: "noon" };

export function readDeparture(search: string): DeparturePreference {
  const params = new URLSearchParams(search);
  const rawCover = params.get("cover") ?? "";
  const cover = Number(rawCover);
  return {
    light: params.get("light") === "sun" ? "sun" : "shade",
    cover: /^\d{1,3}$/.test(rawCover) && cover <= 100 && cover % 5 === 0 ? cover : defaultDeparture.cover,
    flex: departureFlex.find(value => String(value) === params.get("flex")) ?? defaultDeparture.flex,
    band: departureBands.find(value => value.id === params.get("hours"))?.id ?? defaultDeparture.band,
  };
}

export function shadePlanSearch(state: ShadeState, pref: DeparturePreference) {
  const params = new URLSearchParams(shadeSearch(state));
  params.set("light", pref.light);
  params.set("cover", String(pref.cover));
  params.set("flex", String(pref.flex));
  params.set("hours", pref.band);
  return "?" + params;
}

type LightSample = { minute: number; daylight: boolean; a: { share: number }; b: { share: number } };
type Window = { start: number; end: number; lowest: number; mean: number; meets: boolean };
const interval = 15;
const tolerance = 1e-9;

export function departureWindows(day: readonly LightSample[], side: "a" | "b", pref: DeparturePreference) {
  const band = departureBands.find(value => value.id === pref.band)!;
  const steps = pref.flex / interval;
  const windows: Window[] = [];
  for (const [index, first] of day.entries()) {
    const end = first.minute + pref.flex;
    if (first.minute < band.from || end > band.to) continue;
    const samples = day.slice(index, index + steps + 1);
    if (samples.length !== steps + 1 || samples.some((sample, i) => !sample.daylight || sample.minute !== first.minute + i * interval)) continue;
    const coverage = samples.map(sample => pref.light === "shade" ? sample[side].share : 1 - sample[side].share);
    const lowest = Math.min(...coverage);
    const mean = coverage.reduce((sum, value) => sum + value, 0) / coverage.length;
    windows.push({ start: first.minute, end, lowest, mean, meets: lowest + tolerance >= pref.cover / 100 });
  }
  const rank = (a: Window, b: Window) => {
    if (Math.abs(a.lowest - b.lowest) > tolerance) return b.lowest - a.lowest;
    if (Math.abs(a.mean - b.mean) > tolerance) return b.mean - a.mean;
    return a.start - b.start;
  };
  const best = windows.reduce<Window | null>((top, next) => !top || rank(next, top) < 0 ? next : top, null);
  return { windows, best, count: windows.filter(window => window.meets).length };
}

export function departureCsv(
  days: readonly { route: { id: string }; day: readonly LightSample[] }[],
  state: ShadeState,
  pref: DeparturePreference,
) {
  return [
    csvRow(["city", "date", "addition", "height_m", "route", "layout", "preference", "minimum_pct", "search_band", "flex_minutes", "start_local", "end_local", "lowest_pct", "mean_pct", "qualifies"]),
    ...days.flatMap(({ route, day }) => (["a", "b"] as const).flatMap(side =>
      departureWindows(day, side, pref).windows.map(window => csvRow([
        state.city, state.date, state.plan, state.height, route.id, side.toUpperCase(), pref.light, pref.cover, pref.band, pref.flex,
        minuteText(window.start), minuteText(window.end), (window.lowest * 100).toFixed(4), (window.mean * 100).toFixed(4), window.meets ? "yes" : "no",
      ])),
    )),
  ].join("\r\n");
}

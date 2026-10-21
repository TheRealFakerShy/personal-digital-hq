import data from "@/lib/fishing-window-data.json";
export const windowFish = data.fish;
export type WindowFish = typeof windowFish[number];
export type WindowRule = Pick<WindowFish, "previous" | "weather" | "startHour" | "endHour" | "rates">;
export type FishingWindow = { start: number; end: number };
export const ET_HOUR = 175000, WEATHER_PERIOD = ET_HOUR * 8;
// Forecast target adapted from icykoneko / SaintCoinach. MIT notice in public/licenses.
export function forecastTarget(ms: number) {
  const seconds = Math.floor(ms / 1000), bell = seconds / 175;
  const increment = (bell + 8 - bell % 8) % 24;
  const base = (Math.floor(seconds / 4200) >>> 0) * 100 + increment;
  const step = ((base << 11) ^ base) >>> 0;
  return (((step >>> 8) ^ step) >>> 0) % 100;
}
export function weatherAt(fish: WindowRule, ms: number) {
  const target = forecastTarget(ms);
  return fish.rates.find(rate => target < rate[1])![0];
}
export function eorzeaClock(ms: number) {
  const minute = Math.floor(ms / (ET_HOUR / 60)) % 1440;
  return `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
}
// Intersect ET time-of-day with consecutive weather periods. Includes an active window.
// Only environmental eligibility: intuition setup, bait, catch success and Fish Eyes are not simulated.
export function fishingWindows(fish: WindowRule, now: number, count = 3, days = 90): FishingWindow[] {
  if (!Number.isFinite(now) || now < 0 || count < 1 || count > 10 || days < 1 || days > 365) return [];
  const windows: FishingWindow[] = [], horizon = now + days * 86400000;
  const segments = (period: number): FishingWindow[] => {
    if (fish.previous.length && !fish.previous.includes(weatherAt(fish, period - WEATHER_PERIOD))) return [];
    if (fish.weather.length && !fish.weather.includes(weatherAt(fish, period))) return [];
    const day = Math.floor(period / (ET_HOUR * 24)) * ET_HOUR * 24;
    return [-1, 0].map(offset => {
      const start = Math.max(period, day + (fish.startHour + offset * 24) * ET_HOUR);
      const rawEnd = fish.endHour <= fish.startHour ? fish.endHour + 24 : fish.endHour;
      const end = Math.min(period + WEATHER_PERIOD, day + (rawEnd + offset * 24) * ET_HOUR, horizon);
      return { start, end };
    }).filter(window => window.end > window.start);
  };
  const currentPeriod = Math.floor(now / WEATHER_PERIOD) * WEATHER_PERIOD;
  let period = currentPeriod;
  // Recover the true opening of a window that began in an earlier weather period.
  if (segments(period).some(window => window.start === period && window.end > now)) {
    const earliest = Math.max(0, now - days * 86400000);
    while (period >= WEATHER_PERIOD && period > earliest && segments(period - WEATHER_PERIOD).some(window => window.end === period)) period -= WEATHER_PERIOD;
  }
  for (; period < horizon; period += WEATHER_PERIOD) {
    for (const { start, end } of segments(period)) {
      if (end <= now && period >= currentPeriod) continue;
      const last = windows.at(-1);
      if (last?.end === start) last.end = end;
      else { if (windows.length >= count) return windows; windows.push({ start, end }); }
    }
    // Finish merging adjacent eligible periods before returning the requested count.
    if (windows.length >= count && windows.at(-1)!.end < period + WEATHER_PERIOD) return windows;
  }
  return windows;
}
export const weatherNames: Record<number, string[]> = data.weatherNames;
export const royalFish = windowFish.filter(fish => fish.kind === "legendary");
export const ownerFishing = { reviewedAt: "2026-10-16", remaining: [52008, 52000, 52007, 49794] };
export const isTimed = (rule: WindowRule) => rule.startHour !== 0 || rule.endHour !== 24 || rule.previous.length > 0 || rule.weather.length > 0;
export function windowBasis(fish: WindowFish) {
  const prerequisite = !isTimed(fish) ? fish.prerequisites.filter(isTimed).sort((a, b) => (b.previous.length > 0 ? 4 : 0) + (b.weather.length > 0 ? 2 : 0) - (a.previous.length > 0 ? 4 : 0) - (a.weather.length > 0 ? 2 : 0))[0] : undefined;
  return { rule: prerequisite ?? fish, prerequisite };
}
export function etHourLabel(hour: number) { return `${String(Math.floor(hour)).padStart(2, "0")}:${String(Math.round((hour % 1) * 60)).padStart(2, "0")}`; }
export function durationLabel(ms: number, zh: boolean) {
  const seconds = Math.max(0, Math.ceil(ms / 1000)), days = Math.floor(seconds / 86400), hours = Math.floor(seconds % 86400 / 3600), minutes = Math.floor(seconds % 3600 / 60), rest = seconds % 60;
  return days ? `${days}${zh ? "天" : "d"} ${hours}${zh ? "小时" : "h"}` : hours ? `${hours}${zh ? "小时" : "h"} ${minutes}${zh ? "分" : "m"}` : `${minutes}${zh ? "分" : "m"} ${String(rest).padStart(2, "0")}${zh ? "秒" : "s"}`;
}
export const fishWatchKey = "ronaldo-fish-watch-v1";
export function decodeWatchlist(value: string | null) {
  if (!value || value.length > 2000) return [];
  try { const parsed: unknown = JSON.parse(value); return Array.isArray(parsed) ? [...new Set(parsed.filter((id): id is number => typeof id === "number" && windowFish.some(fish => fish.id === id)))].slice(0, 38) : []; } catch { return []; }
}

export const inspectFishEvent = "ljl-inspect-fish-guide";

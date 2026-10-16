import data from "@/lib/fishing-window-data.json";
export const windowFish = data.fish;
export type WindowFish = typeof windowFish[number];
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
export function weatherAt(fish: WindowFish, ms: number) {
  const target = forecastTarget(ms);
  return fish.rates.find(rate => target < rate[1])![0];
}
export function eorzeaClock(ms: number) {
  const minute = Math.floor(ms / (ET_HOUR / 60)) % 1440;
  return `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
}
// Intersect ET time-of-day with consecutive weather periods. Includes an active window.
// Only environmental eligibility: intuition setup, bait, catch success and Fish Eyes are not simulated.
export function fishingWindows(fish: WindowFish, now: number, count = 3, days = 90): FishingWindow[] {
  if (!Number.isFinite(now) || now < 0 || count < 1 || count > 10 || days < 1 || days > 365) return [];
  const windows: FishingWindow[] = [], horizon = now + days * 86400000;
  let period = Math.floor(now / WEATHER_PERIOD) * WEATHER_PERIOD;
  for (; period < horizon; period += WEATHER_PERIOD) {
    if (fish.previous.length && !fish.previous.includes(weatherAt(fish, period - WEATHER_PERIOD))) continue;
    if (fish.weather.length && !fish.weather.includes(weatherAt(fish, period))) continue;
    const day = Math.floor(period / (ET_HOUR * 24)) * ET_HOUR * 24;
    for (const offset of [-1, 0]) {
      const start = Math.max(period, day + (fish.startHour + offset * 24) * ET_HOUR);
      const rawEnd = fish.endHour <= fish.startHour ? fish.endHour + 24 : fish.endHour;
      const end = Math.min(period + WEATHER_PERIOD, day + (rawEnd + offset * 24) * ET_HOUR, horizon);
      if (end <= now || end <= start) continue;
      const last = windows.at(-1);
      if (last?.end === start) last.end = end;
      else { if (windows.length >= count) return windows; windows.push({ start, end }); }
    }
    // Finish merging adjacent eligible periods before returning the requested count.
    if (windows.length >= count && windows.at(-1)!.end < period + WEATHER_PERIOD) return windows;
  }
  return windows;
}
export const weatherNames: Record<number, [string, string]> = { 1: ["Clear Skies", "碧空"], 2: ["Fair Skies", "晴朗"], 3: ["Clouds", "阴云"], 4: ["Fog", "薄雾"], 5: ["Wind", "微风"], 7: ["Rain", "小雨"], 8: ["Showers", "暴雨"] };

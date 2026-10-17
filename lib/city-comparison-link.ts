import { cities, metrics, type City, type CityForecast, type MetricId } from "@/lib/city-observatory";
import { siteUrl, type Locale } from "@/lib/site";

export type CityComparison = { pair: [City, City]; metric: MetricId; hour: number };
const marker = "#compare=";
const text = (v: unknown, max = 120): v is string => typeof v === "string" && v.length > 0 && v.length <= max && !/[\u0000-\u001f\u007f]/.test(v);
function cityFrom(value: unknown): City | null {
  if (!value || typeof value !== "object") return null;
  const c = value as Record<string, unknown>;
  const familiar = cities.find(city => city.id === c.id);
  if (familiar) return familiar;
  if (!text(c.id, 40) || !/^geonames-[1-9]\d{0,14}$/.test(c.id) || !text(c.en) || !text(c.zh) || !text(c.timeZone, 100) || typeof c.latitude !== "number" || !Number.isFinite(c.latitude) || Math.abs(c.latitude) > 90 || typeof c.longitude !== "number" || !Number.isFinite(c.longitude) || Math.abs(c.longitude) > 180) return null;
  try { new Intl.DateTimeFormat("en", { timeZone: c.timeZone }).format(0); } catch { return null; }
  if ([c.region, c.country].some(v => v !== undefined && v !== "" && !text(v))) return null;
  return { id: c.id, en: c.en, zh: c.zh, latitude: c.latitude, longitude: c.longitude, timeZone: c.timeZone, ...(c.region ? { region: c.region as string } : {}), ...(c.country ? { country: c.country as string } : {}) };
}
export function readCityComparison(hash: string): CityComparison | null {
  if (!hash.startsWith(marker) || hash.length > 12000) return null;
  try {
    const raw = decodeURIComponent(hash.slice(marker.length));
    if (raw.length > 3000) return null;
    const d = JSON.parse(raw);
    if (d?.v !== 1 || !Array.isArray(d.pair) || d.pair.length !== 2 || !metrics.some(m => m.id === d.metric) || !Number.isInteger(d.hour) || d.hour < 0 || d.hour > 23) return null;
    const a = cityFrom(d.pair[0]), b = cityFrom(d.pair[1]);
    return a && b && a.id !== b.id ? { pair: [a, b], metric: d.metric, hour: d.hour } : null;
  } catch { return null; }
}
export function cityComparisonLink(state: CityComparison, locale: Locale) {
  const compact = state.pair.map(c => cities.some(f => f.id === c.id) ? { id: c.id } : { id: c.id, en: c.en, zh: c.zh, latitude: c.latitude, longitude: c.longitude, timeZone: c.timeZone, ...(c.region ? { region: c.region } : {}), ...(c.country ? { country: c.country } : {}) });
  const hash = marker + encodeURIComponent(JSON.stringify({ v: 1, pair: compact, metric: state.metric, hour: state.hour }));
  if (!readCityComparison(hash)) return null;
  return `${siteUrl}${locale === "zh" ? "/zh" : ""}/life/city-observatory${hash}`;
}
export function emptyCityForecast(city: City, now: number): CityForecast {
  const start = Math.floor(now / 3600000) * 3600;
  const forecast = { time: Array.from({ length: 24 }, (_, i) => start + i * 3600), values: {}, fetchedAt: "", latitude: city.latitude, longitude: city.longitude, source: "unloaded" as const };
  return { weather: forecast, air: forecast };
}

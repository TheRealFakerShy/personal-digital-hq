import type { SolarLocation } from "@/lib/daylight";

export type VisitorLocation = SolarLocation & { label: string; source: "ip" | "device" };
export type Weather = { temperature: number; code: number; at: string };
export type Environment = { phase: "idle" | "loading" | "ready" | "error"; location: VisitorLocation | null; weather: Weather | null; weatherStatus: "idle" | "loading" | "ready" | "error"; preciseStatus: "idle" | "loading" | "ready" | "denied" | "error" };
const initial: Environment = { phase: "idle", location: null, weather: null, weatherStatus: "idle", preciseStatus: "idle" };
let value = initial;
let inFlight: Promise<void> | null = null;
let requestId = 0;
let preciseRequestId = 0;
let weatherBlockedUntil = 0;
const listeners = new Set<() => void>();
const cacheKey = "ronaldo-city-weather-v1", failureKey = "ronaldo-city-cooldown-v1";
const ttl = 30 * 60000;
export const environmentSnapshot = () => value;
export const environmentServerSnapshot = () => initial;
export const subscribeEnvironment = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
export function validTimeZone(zone: unknown): zone is string { if (typeof zone !== "string") return false; try { new Intl.DateTimeFormat("en", { timeZone: zone }).format(); return true; } catch { return false; } }
function validCoordinates(latitude: unknown, longitude: unknown): latitude is number { return typeof latitude === "number" && Number.isFinite(latitude) && Math.abs(latitude) <= 90 && typeof longitude === "number" && Number.isFinite(longitude) && Math.abs(longitude) <= 180; }
function publish(next: Environment) { value = next; listeners.forEach(listener => listener()); }
function cache() { if (value.location?.source !== "ip") return; try { sessionStorage.setItem(cacheKey, JSON.stringify({ at: Date.now(), location: value.location, weather: value.weather, weatherStatus: value.weatherStatus })); } catch {} }
function restore() {
  try {
    const c = JSON.parse(sessionStorage.getItem(cacheKey) ?? "null");
    if (!c || !Number.isFinite(c.at) || Date.now() - c.at < 0 || Date.now() - c.at >= ttl || c.location?.source !== "ip" || !validCoordinates(c.location.latitude, c.location.longitude) || !validTimeZone(c.location.timeZone) || typeof c.location.label !== "string") return false;
    const w = c.weather;
    const weather = w && Number.isFinite(w.temperature) && Number.isInteger(w.code) && typeof w.at === "string" ? w as Weather : null;
    publish({ ...initial, phase: "ready", location: c.location, weather, weatherStatus: weather ? "ready" : "error" }); return true;
  } catch { return false; }
}
async function json(url: string, weather = false) {
  const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 8000);
  try { const response = await fetch(url, { signal: controller.signal, credentials: "omit", referrerPolicy: "no-referrer" }); if (!response.ok) { if (weather && (response.status === 429 || response.status === 403)) weatherBlockedUntil = Date.now() + 5 * 60000; throw new Error("unavailable"); } return await response.json(); }
  finally { clearTimeout(timer); }
}
async function weatherFor(location: VisitorLocation, id: number) {
  if (Date.now() < weatherBlockedUntil) { if (id === requestId) publish({ ...value, weatherStatus: "error" }); return; }
  try {
    const data = await json(`https://api.open-meteo.com/v1/forecast?latitude=${location.latitude.toFixed(2)}&longitude=${location.longitude.toFixed(2)}&current=temperature_2m,weather_code&timezone=auto`, true);
    const c = data.current;
    if (!c || !Number.isFinite(c.temperature_2m) || !Number.isInteger(c.weather_code) || typeof c.time !== "string") throw new Error("invalid weather");
    if (id !== requestId) return;
    publish({ ...value, location: { ...location, timeZone: validTimeZone(data.timezone) ? data.timezone : location.timeZone }, weather: { temperature: c.temperature_2m, code: c.weather_code, at: c.time }, weatherStatus: "ready" });
  } catch { if (id === requestId) publish({ ...value, weather: null, weatherStatus: "error" }); }
  if (id === requestId) cache();
}
export function ensureEnvironment() {
  if (inFlight || value.phase !== "idle") return inFlight ?? Promise.resolve();
  if (restore()) return Promise.resolve();
  try { if (Date.now() < Number(sessionStorage.getItem(failureKey))) { publish({ ...initial, phase: "error" }); return Promise.resolve(); } } catch {}
  const id = ++requestId; publish({ ...value, phase: "loading" });
  inFlight = (async () => {
    try {
      const data = await json("https://ipwho.is/");
      if (!data.success || !validCoordinates(data.latitude, data.longitude) || !validTimeZone(data.timezone?.id)) throw new Error("invalid location");
      if (id !== requestId) return;
      const location: VisitorLocation = { latitude: Number(data.latitude.toFixed(2)), longitude: Number(data.longitude.toFixed(2)), timeZone: data.timezone.id, label: [...new Set([data.city, data.region, data.country].filter((s): s is string => typeof s === "string" && Boolean(s.trim())))].join(", ") || data.timezone.id, source: "ip" };
      publish({ ...value, phase: "ready", location, weatherStatus: "loading" });
      await weatherFor(location, id);
    } catch {
      if (id === requestId) { publish({ ...value, phase: "error" }); try { sessionStorage.setItem(failureKey, String(Date.now() + 5 * 60000)); } catch {} }
    } finally { inFlight = null; }
  })();
  return inFlight;
}
export function requestPreciseLocation() {
  if (value.preciseStatus === "loading") return;
  if (!navigator.geolocation) { publish({ ...value, preciseStatus: "error" }); return; }
  publish({ ...value, preciseStatus: "loading" });
  const preciseId = ++preciseRequestId;
  navigator.geolocation.getCurrentPosition(position => {
    if (preciseId !== preciseRequestId) return;
    const id = ++requestId;
    const latitude = Number(position.coords.latitude.toFixed(2)), longitude = Number(position.coords.longitude.toFixed(2));
    if (!validCoordinates(latitude, longitude)) { publish({ ...value, preciseStatus: "error" }); return; }
    const location: VisitorLocation = { latitude, longitude, label: "", timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC", source: "device" };
    publish({ ...value, phase: "ready", location, weather: null, weatherStatus: "loading", preciseStatus: "ready" });
    void weatherFor(location, id);
  }, error => { if (preciseId === preciseRequestId) publish({ ...value, preciseStatus: error.code === 1 ? "denied" : "error" }); }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 });
}
export function retryWeather() { if (value.location && value.weatherStatus !== "loading") { const id = ++requestId; publish({ ...value, weatherStatus: "loading" }); void weatherFor(value.location, id); } }

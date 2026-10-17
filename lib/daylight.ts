import { getPosition, getTimes } from "suncalc";
import { offsetMinutes } from "@/lib/local-time";

export type SolarLocation = { latitude: number; longitude: number; timeZone: string };
export function daylightAt(date: Date, location: SolarLocation) {
  const times = getTimes(date, location.latitude, location.longitude, 0, offsetMinutes(date, location.timeZone));
  const r=times.sunrise?.getTime(),s=times.sunset?.getTime();
  const rise = typeof r === "number" && Number.isFinite(r) ? r : null, set = typeof s === "number" && Number.isFinite(s) ? s : null;
  const isDay = times.alwaysUp ? true : times.alwaysDown ? false : rise !== null && set !== null ? date.getTime() >= rise && date.getTime() < set : getPosition(date, location.latitude, location.longitude).altitude >= -0.26667;
  return { isDay, sunrise: rise, sunset: set, polar: times.alwaysUp ? "day" : times.alwaysDown ? "night" : null };
}

import { getPosition, getTimes } from "suncalc";
import { offsetMinutes } from "@/lib/local-time";

export type SolarLocation = { latitude: number; longitude: number; timeZone: string };
export function daylightAt(date: Date, location: SolarLocation) {
  const times = getTimes(date, location.latitude, location.longitude, 0, offsetMinutes(date, location.timeZone));
  const rise = times.sunrise?.getTime() ?? null, set = times.sunset?.getTime() ?? null;
  const isDay = times.alwaysUp ? true : times.alwaysDown ? false : rise !== null && set !== null ? date.getTime() >= rise && date.getTime() < set : getPosition(date, location.latitude, location.longitude).altitude >= -0.26667;
  return { isDay, sunrise: rise, sunset: set, polar: times.alwaysUp ? "day" : times.alwaysDown ? "night" : null };
}

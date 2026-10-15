import { daylightAt, type SolarLocation } from "@/lib/daylight";
import type { AutoSource, ThemePreference } from "@/lib/theme";

export function resolveAppearance(preference: ThemePreference, source: AutoSource, date: Date, systemDark: boolean, location: SolarLocation | null) {
  if (preference !== "auto") return { theme: preference, basis: "manual" };
  if (source === "system") return { theme: systemDark ? "dark" : "light", basis: "system" };
  if (source === "sun" && location) return { theme: daylightAt(date, location).isDay ? "light" : "dark", basis: "sun" };
  return { theme: date.getHours() >= 7 && date.getHours() < 19 ? "light" : "dark", basis: source === "sun" ? "clock-fallback" : "clock" };
}

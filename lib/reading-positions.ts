import { discussionPath, discussionPaths } from "@/lib/community";
import type { Locale } from "@/lib/site";
export type ReadingPosition = { path: string; anchor: string; percent: number; savedAt: string; locale: Locale };
export function validReadingPosition(value: unknown): value is ReadingPosition {
  if (!value || typeof value !== "object") return false;
  const item = value as ReadingPosition;
  return typeof item.path === "string" && discussionPath(item.path) === item.path && typeof item.anchor === "string" && (item.anchor === "" || /^[a-zA-Z][a-zA-Z0-9_:.-]{0,99}$/.test(item.anchor)) && Number.isInteger(item.percent) && item.percent >= 0 && item.percent <= 100 && typeof item.savedAt === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(item.savedAt) && Number.isFinite(Date.parse(item.savedAt)) && new Date(item.savedAt).toISOString() === item.savedAt && (item.locale === "en" || item.locale === "zh");
}
export function cleanReadingPosition(item: ReadingPosition): ReadingPosition { return { path: item.path, anchor: item.anchor, percent: item.percent, savedAt: item.savedAt, locale: item.locale }; }
export function decodeReadingPositions(raw: string) {
  if (raw.length > 30000) return [];
  try { const value: unknown = JSON.parse(raw); if (!Array.isArray(value)) return []; const positions = new Map<string, ReadingPosition>(); for (const item of value.slice(0, discussionPaths.length)) if (validReadingPosition(item)) positions.set(item.path, cleanReadingPosition(item)); return [...positions.values()].sort((a, b) => b.savedAt.localeCompare(a.savedAt)); } catch { return []; }
}
export function positionHref(item: ReadingPosition, locale: Locale) { return `${locale === "zh" ? "/zh" : ""}${item.path}${item.anchor ? "#" + item.anchor : ""}`; }

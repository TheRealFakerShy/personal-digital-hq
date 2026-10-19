import { csvRow } from "@/lib/csv-row";
import { fishingOutcomes, outcomeLabels, type FishingEntry } from "@/lib/fishing-notebook";
import { windowFish } from "@/lib/fishing-windows";
import type { Locale } from "@/lib/site";
export function validReviewDay(value: string) { return /^20\d\d-\d\d-\d\d$/.test(value) && Number.isFinite(Date.parse(value + "T00:00:00.000Z")) && new Date(value + "T00:00:00.000Z").toISOString().slice(0, 10) === value; }
export function fishingReview(entries: readonly FishingEntry[], from = "", to = "") {
  if ((from && !validReviewDay(from)) || (to && !validReviewDay(to)) || (from && to && from > to)) return null;
  const rows = entries.filter(entry => (!from || entry.at.slice(0, 10) >= from) && (!to || entry.at.slice(0, 10) <= to));
  const days = new Map<string, number>(); for (const row of rows) { const day = row.at.slice(0, 10); days.set(day, (days.get(day) || 0) + 1); }
  return { count: rows.length, notes: rows.filter(row => row.note.trim()).length, outcomes: fishingOutcomes.map(outcome => ({ outcome, count: rows.filter(row => row.outcome === outcome).length })), days: [...days].sort(([a], [b]) => a.localeCompare(b)).map(([day, count]) => ({ day, count })), fish: windowFish.map(fish => ({ fish, counts: fishingOutcomes.map(outcome => rows.filter(row => row.fish === fish.id && row.outcome === outcome).length) })).filter(row => row.counts.some(Boolean)).sort((a, b) => b.counts.reduce((x, y) => x + y, 0) - a.counts.reduce((x, y) => x + y, 0) || a.fish.id - b.fish.id) };
}
export function fishingReviewCsv(entries: readonly FishingEntry[], from: string, to: string, locale: Locale) {
  const result = fishingReview(entries, from, to); if (!result) return null;
  return ["# Saved-entry counts, not attempts or catch rates; calendar dates use UTC", csvRow(["fish_id", "fish", ...fishingOutcomes.map(id => outcomeLabels[id][locale])]), ...result.fish.map(row => csvRow([row.fish.id, locale === "zh" ? row.fish.zh : row.fish.name, ...row.counts])), ""].join("\n");
}

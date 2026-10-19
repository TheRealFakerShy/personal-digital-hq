import { canonicalReadingId, readingItem } from "@/lib/reading-catalogue";
export function readingBackup(ids: string[]) { return { kind: "ljl-reading-list", version: 1, ids: [...new Set(ids.filter(id => !!readingItem(id)).map(canonicalReadingId))] }; }
export function parseReadingBackup(raw: string): { ids: string[]; ignored: number } | null {
  if (raw.length > 65536) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (!value || typeof value !== "object" || !("kind" in value) || value.kind !== "ljl-reading-list" || !("version" in value) || value.version !== 1 || !("ids" in value) || !Array.isArray(value.ids) || value.ids.length > 300 || !value.ids.every(id => typeof id === "string" && id.length < 160)) return null;
    const valid = value.ids.filter(id => !!readingItem(id));
    return { ids: [...new Set(valid.map(canonicalReadingId))], ignored: value.ids.length - valid.length };
  } catch { return null; }
}

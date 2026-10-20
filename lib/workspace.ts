import { decisionLimit, readDecisionJournal, type DecisionRecord } from "@/lib/decision-journal";
import { canonicalReadingId, readingItem } from "@/lib/reading-catalogue";
import { decodeCommentDrafts, type CommentDraft } from "@/lib/community";
import { cleanReadingPosition, validReadingPosition, type ReadingPosition } from "@/lib/reading-positions";
import { raidChecks, validRaidPlan, type RaidPlan } from "@/lib/raid-desk";
import { mergeFishingEntries, notebookJson, readFishingNotebook, type FishingEntry } from "@/lib/fishing-notebook";
import { localDataKeys } from "@/lib/local-data";

export const workspaceAreas = ["reading", "positions", "raids", "fishing", "decisions", "drafts"] as const;
export type WorkspaceArea = typeof workspaceAreas[number];
export const workspaceLabels = { decisions: { en: "Decision journal", zh: "决策日志" }, reading: { en: "Reading list", zh: "阅读清单" }, positions: { en: "Reading positions", zh: "阅读位置" }, raids: { en: "Raid preparation", zh: "高难准备" }, fishing: { en: "Fishing notebook", zh: "出钓手记" }, drafts: { en: "Comment drafts", zh: "评论草稿" } };
export type WorkspaceData = { decisions?: DecisionRecord[]; reading?: string[]; positions?: ReadingPosition[]; raids?: RaidPlan[]; fishing?: FishingEntry[]; drafts?: CommentDraft[] };
export type Workspace = { kind: "ljl-workspace"; version: 1; createdAt: string; data: WorkspaceData };
export interface WorkspaceStorage { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void }
const iso = (value: unknown): value is string => typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString() === value;
export function cleanRaidPlan(plan: RaidPlan): RaidPlan { return { encounter: plan.encounter, role: plan.role, job: plan.job, target: plan.target, choices: Object.fromEntries(Object.entries(plan.choices)), checks: raidChecks.filter(check => plan.checks.includes(check.id)).map(check => check.id), note: plan.note }; }
function uniqueBy<T>(items: T[], identity: (item: T) => string) { return new Set(items.map(identity)).size === items.length; }
export function validateWorkspace(value: unknown): Workspace {
  if (!value || typeof value !== "object") throw new Error("format");
  const input = value as Workspace;
  if (input.kind !== "ljl-workspace" || input.version !== 1 || !iso(input.createdAt) || !input.data || typeof input.data !== "object" || Array.isArray(input.data) || !Object.keys(input.data).length || !Object.keys(input.data).every(key => workspaceAreas.includes(key as WorkspaceArea))) throw new Error("format");
  const data: WorkspaceData = {};
  for (const area of workspaceAreas) {
    if (!Object.hasOwn(input.data, area)) continue;
    const values = input.data[area]; if (!Array.isArray(values)) throw new Error("format");
    if (area === "reading") {
      if (values.length > 300 || !values.every(id => typeof id === "string" && !!readingItem(id))) throw new Error("reading");
      data.reading = [...new Set((values as string[]).map(canonicalReadingId))];
    } else if (area === "positions") {
      if (values.length > 100 || !values.every(validReadingPosition) || !uniqueBy(values as ReadingPosition[], item => item.path)) throw new Error("positions");
      data.positions = (values as ReadingPosition[]).map(cleanReadingPosition);
    } else if (area === "raids") {
      if (values.length > 5 || !values.every(validRaidPlan) || !uniqueBy(values as RaidPlan[], item => item.encounter)) throw new Error("raids");
      data.raids = (values as RaidPlan[]).map(cleanRaidPlan);
    } else if (area === "fishing") {
      data.fishing = readFishingNotebook(JSON.stringify({ version: 1, entries: values }));
    } else if (area === "decisions") {
      data.decisions = readDecisionJournal(JSON.stringify(values));
    } else {
      const drafts = decodeCommentDrafts(JSON.stringify(values));
      if (drafts.length !== values.length || !uniqueBy(drafts, item => item.path)) throw new Error("drafts");
      data.drafts = drafts;
    }
  }
  return { kind: "ljl-workspace", version: 1, createdAt: input.createdAt, data };
}
export function captureWorkspace(storage: Pick<WorkspaceStorage, "getItem">, areas: readonly WorkspaceArea[]): Workspace {
  const data: Record<string, unknown> = {};
  for (const area of new Set(areas)) { if (!workspaceAreas.includes(area)) throw new Error("area"); const raw = storage.getItem(localDataKeys[area]); if (raw !== null && raw.length > 500000) throw new Error("size"); if (area === "fishing") data[area] = readFishingNotebook(raw); else data[area] = raw === null ? [] : JSON.parse(raw); }
  return validateWorkspace({ kind: "ljl-workspace", version: 1, createdAt: new Date().toISOString(), data });
}
export type WorkspaceMerge = { rows: { area: WorkspaceArea; current: number; incoming: number; added: number; retained: number }[]; writes: { key: string; before: string | null; after: string }[]; expected: { key: string; raw: string | null }[] };
export function prepareWorkspaceMerge(storage: WorkspaceStorage, incoming: Workspace, selected: readonly WorkspaceArea[]): WorkspaceMerge {
  const source = validateWorkspace(incoming), areas = [...new Set(selected)].filter(area => Object.hasOwn(source.data, area));
  if (!areas.length) throw new Error("selection");
  const snapshots = new Map(areas.map(area => [localDataKeys[area], storage.getItem(localDataKeys[area])]));
  const current = captureWorkspace({ getItem: key => snapshots.get(key as typeof localDataKeys[WorkspaceArea]) ?? null }, areas), writes: WorkspaceMerge["writes"] = [], expected: WorkspaceMerge["expected"] = [], rows: WorkspaceMerge["rows"] = [];
  for (const area of areas) {
    const a = current.data[area]!, b = source.data[area]!, identity = (item: unknown) => area === "reading" ? String(item) : area === "positions" || area === "drafts" ? (item as ReadingPosition).path : area === "raids" ? (item as RaidPlan).encounter : (item as { id: string }).id;
    const map = new Map((a as unknown[]).map(item => [identity(item), item]));
    let retained = 0; for (const item of b) { const id = identity(item); if (map.has(id)) retained++; else map.set(id, item); }
    const merged = area === "fishing" ? mergeFishingEntries(a as FishingEntry[], b as FishingEntry[]) : [...map.values()];
    if (area === "decisions" && merged.length > decisionLimit) throw new Error("decisions-limit");
    const key = localDataKeys[area], before = snapshots.get(key) ?? null, added = merged.length - a.length;
    expected.push({ key, raw: before }); rows.push({ area, current: a.length, incoming: b.length, added, retained });
    if (added) writes.push({ key, before, after: area === "fishing" ? notebookJson(merged as FishingEntry[]) : JSON.stringify(merged) });
  }
  return { rows, writes, expected };
}
export function applyWorkspaceMerge(storage: WorkspaceStorage, plan: WorkspaceMerge): { status: "success" | "stale" | "unavailable" | "rolled-back" | "partial"; keys: string[] } {
  try { if (plan.expected.some(item => storage.getItem(item.key) !== item.raw)) return { status: "stale", keys: [] }; } catch { return { status: "unavailable", keys: [] }; }
  const attempted: WorkspaceMerge["writes"] = [];
  try { for (const write of plan.writes) { attempted.push(write); storage.setItem(write.key, write.after); } return { status: "success", keys: attempted.map(item => item.key) }; }
  catch { let restored = true; for (const write of attempted.reverse()) try { if (write.before === null) storage.removeItem(write.key); else storage.setItem(write.key, write.before); } catch { restored = false; } return { status: restored ? "rolled-back" : "partial", keys: attempted.map(item => item.key) }; }
}
export function parseRaidPreparation(raw: string): RaidPlan | null {
  if (raw.length > 32768) return null;
  try { const value: unknown = JSON.parse(raw); if (!value || typeof value !== "object" || !("kind" in value) || value.kind !== "ljl-raid-preparation" || !("version" in value) || value.version !== 1 || !("plan" in value) || !validRaidPlan(value.plan)) return null; return cleanRaidPlan(value.plan); } catch { return null; }
}

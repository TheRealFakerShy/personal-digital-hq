export const deskPath = "/explore/experiment-desk";
export const deskAnchor = "experiment-compare";
export const deskApi = "/api/experiment-desk.json";
export const deskTitle = { en: "Experiment Desk", zh: "实验对照台" };
export const deskDescription = {
  en: "Save an experiment from any of four studios, put two results side by side, and reopen either run with its original settings.",
  zh: "从四个实验工具留存配置，并排比较两次结果。每份记录都能回到原工具，按当时的设置复跑。",
};

export const sources = ["district", "resilience", "relay", "wind"] as const;
export type Source = typeof sources[number];
export type Snapshot = { tool: Source; code: string };
export type Entry = { setup: Snapshot; note: string };
export const entryLimit = 24;
export const noteLimit = 360;
export const archiveLimit = 58000;

export function isSnapshot(input: unknown): input is Snapshot {
  if (!input || typeof input !== "object" || !("tool" in input) || !("code" in input)) return false;
  return sources.includes(input.tool as Source) && typeof input.code === "string" &&
    /^[a-zA-Z0-9#=:.~_%\-]{1,650}$/.test(input.code);
}

export function snapshotKey(snapshot: Snapshot) {
  return snapshot.tool + "|" + snapshot.code;
}

export function keyToSnapshot(key: string | null): Snapshot | undefined {
  if (!key || key.length > 700) return;
  const [tool, code, ...rest] = key.split("|");
  const candidate = { tool, code };
  if (rest.length === 0 && isSnapshot(candidate)) return candidate;
}

export function archive(entries: Entry[]) {
  return JSON.stringify({ version: 1, entries }, null, 2);
}

export function readArchive(raw: string): Entry[] | undefined {
  if (raw.length > archiveLimit) return;
  try {
    const parsed = JSON.parse(raw);
    if (parsed?.version !== 1 || !Array.isArray(parsed.entries) || parsed.entries.length > entryLimit) return;
    const unique = new Map<string, Entry>();
    for (const item of parsed.entries) {
      if (!isSnapshot(item?.setup) || typeof item.note !== "string" || item.note.length > noteLimit) return;
      const { tool, code } = item.setup;
      const setup = { tool, code };
      const key = snapshotKey(setup);
      if (unique.has(key)) return;
      unique.set(key, { setup, note: item.note });
    }
    return Array.from(unique.values());
  } catch {
    return;
  }
}

export function mergeEntries(current: Entry[], incoming: Entry[]) {
  const distinct = new Map(current.map(entry => [snapshotKey(entry.setup), entry]));
  for (const entry of incoming) {
    const key = snapshotKey(entry.setup);
    if (!distinct.has(key)) distinct.set(key, entry);
  }
  if (distinct.size > entryLimit) return;
  return Array.from(distinct.values());
}

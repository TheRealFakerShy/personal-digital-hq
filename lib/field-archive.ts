export const archiveKinds = ["project", "note", "tool"] as const;
export const archiveTopics = ["systems", "evidence", "places", "practice", "making"] as const;
export type ArchiveKind = typeof archiveKinds[number];
export type ArchiveTopic = typeof archiveTopics[number];
export type ArchiveRecord = {
  id: string;
  href: string;
  kind: ArchiveKind;
  topics: ArchiveTopic[];
  period: string;
  title: string;
  context: string;
  summary: string;
  material: string;
  reflection: string;
  contribution?: string;
  search: string;
};
export type ArchiveView = {
  query: string;
  kind: ArchiveKind | "all";
  topic: ArchiveTopic | "all";
  period: string;
  compare: string[];
};
export const defaultArchiveView: ArchiveView = { query: "", kind: "all", topic: "all", period: "all", compare: [] };

export function readArchiveView(search: string, records: readonly ArchiveRecord[]): ArchiveView {
  const query = new URLSearchParams(search);
  const kind = query.get("type") as ArchiveKind;
  const topic = query.get("topic") as ArchiveTopic;
  const period = query.get("year") ?? "all";
  const compare = [...new Set((query.get("compare") ?? "").slice(0, 512).split(","))]
    .filter(id => records.some(record => record.id === id)).slice(0, 2);
  return {
    query: (query.get("q") ?? "").slice(0, 100),
    kind: archiveKinds.includes(kind) ? kind : "all",
    topic: archiveTopics.includes(topic) ? topic : "all",
    period: records.some(record => record.period === period) ? period : "all",
    compare,
  };
}

export function archiveSearch(view: ArchiveView) {
  const params = new URLSearchParams();
  if (view.query) params.set("q", view.query.slice(0, 100));
  if (view.kind !== "all") params.set("type", view.kind);
  if (view.topic !== "all") params.set("topic", view.topic);
  if (view.period !== "all") params.set("year", view.period);
  if (view.compare.length) params.set("compare", view.compare.slice(0, 2).join(","));
  return params.size ? "?" + params : "";
}

export function filterArchive(records: readonly ArchiveRecord[], view: ArchiveView) {
  const words = view.query.normalize("NFKC").toLowerCase().trim().split(/\s+/).filter(Boolean);
  return records.filter(record =>
    (view.kind === "all" || view.kind === record.kind) &&
    (view.topic === "all" || record.topics.includes(view.topic)) &&
    (view.period === "all" || view.period === record.period) &&
    words.every(word => record.search.includes(word)));
}

export function archivePeriods(records: readonly ArchiveRecord[]) {
  return [...new Set(records.map(record => record.period))].sort((a, b) => {
    const yearA = Number(a) || 0;
    const yearB = Number(b) || 0;
    return yearB - yearA || a.localeCompare(b);
  });
}

export function toggleArchiveCompare(compare: string[], id: string) {
  if (compare.includes(id)) return compare.filter(current => current !== id);
  return compare.length < 2 ? [...compare, id] : compare;
}

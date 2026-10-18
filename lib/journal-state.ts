import { siteUrl, type Locale } from "@/lib/site";
import type { JournalTopic } from "@/lib/journal-filter";

export type JournalState = { topic: JournalTopic; query: string; order: "newest" | "oldest" };
export const defaultJournalState: JournalState = { topic: "all", query: "", order: "newest" };
const keys = ["note-topic", "note-q", "note-order"] as const;
export function readJournalState(search: string): JournalState {
  const params = new URLSearchParams(search), topic = params.get(keys[0]);
  return { topic: topic === "everyday" || topic === "learning" || topic === "design" ? topic : "all", query: (params.get(keys[1]) ?? "").slice(0, 160), order: params.get(keys[2]) === "oldest" ? "oldest" : "newest" };
}
export function journalSearch(state: JournalState) {
  const params = new URLSearchParams();
  if (state.topic !== "all") params.set(keys[0], state.topic);
  if (state.query) params.set(keys[1], state.query.slice(0, 160));
  if (state.order !== "newest") params.set(keys[2], state.order);
  return params;
}
export function journalViewUrl(locale: Locale, state: JournalState) {
  const url = new URL(`${locale === "zh" ? "/zh" : ""}/life`, siteUrl);
  url.search = journalSearch(state).toString(); url.hash = "field-notes";
  return url.toString();
}

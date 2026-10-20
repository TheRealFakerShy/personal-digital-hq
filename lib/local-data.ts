export const localDataKeys = {
  reading: "ronaldo-reading-list-v1",
  positions: "ljl-reading-positions-v1",
  raids: "ljl-raid-plans-v1",
  fishing: "ronaldo-fishing-notebook-v1",
  decisions: "ljl-decision-journal-v1",
  drafts: "ljl-comment-drafts-v1",
} as const;
export const workspaceRestoredEvent = "ljl-workspace-restored";
export function restoredKeys(event: Event): string[] { const keys = (event as CustomEvent<{ keys?: unknown }>).detail?.keys; return Array.isArray(keys) ? keys.filter((key): key is string => typeof key === "string") : []; }

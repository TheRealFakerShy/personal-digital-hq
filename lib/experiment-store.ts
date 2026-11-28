import { archive, archiveLimit, isSnapshot, mergeEntries, readArchive, snapshotKey, type Entry } from "@/lib/experiment-record";

export const notebookKey = "ronaldoli-experiment-desk-v1";
const changed = "ronaldoli-experiment-desk-updated";

export function subscribeNotebook(listener: () => void) {
  function onStorage(event: StorageEvent) {
    if (!event.key || event.key === notebookKey) listener();
  }
  window.addEventListener(changed, listener);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(changed, listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getNotebook() {
  try {
    return localStorage.getItem(notebookKey) ?? "";
  } catch {
    return "";
  }
}

export function emptyNotebook() {
  return "";
}

type Mutation = { state: "saved" | "unchanged" | "full" | "unavailable" };

async function changeNotebook(update: (entries: Entry[]) => Entry[] | undefined): Promise<Mutation> {
  function write(): Mutation {
    try {
      const raw = localStorage.getItem(notebookKey);
      const current = raw === null ? [] : readArchive(raw);
      if (!current) return { state: "unavailable" };
      const next = update(current);
      if (!next) return { state: "full" };
      const before = archive(current);
      const after = archive(next);
      if (after.length > archiveLimit) return { state: "full" };
      if (before === after) return { state: "unchanged" };
      localStorage.setItem(notebookKey, after);
      window.dispatchEvent(new Event(changed));
      return { state: "saved" };
    } catch {
      return { state: "unavailable" };
    }
  }
  try {
    return navigator.locks ? await navigator.locks.request(notebookKey, write) : write();
  } catch {
    return { state: "unavailable" };
  }
}

export function addEntries(incoming: Entry[]) {
  if (!incoming.every(item => isSnapshot(item.setup))) return Promise.resolve<Mutation>({ state: "unavailable" });
  return changeNotebook(entries => mergeEntries(entries, incoming));
}

export function updateEntry(key: string, note: string | null) {
  return changeNotebook(entries => note === null
    ? entries.filter(entry => snapshotKey(entry.setup) !== key)
    : entries.map(entry => snapshotKey(entry.setup) === key ? { ...entry, note } : entry));
}

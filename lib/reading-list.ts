"use client";

import { useSyncExternalStore } from "react";
import { publishedContent, type PublishedKind } from "@/lib/published-content";

export const readingListKey = "ronaldo-reading-list-v1";
const eventName = "ronaldo-reading-list-change";
let volatile: string | null = null;
export function decodeReadingList(raw: string) {
  if (raw.length > 2048) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter((id): id is PublishedKind => publishedContent.some(item => item.id === id)))];
  } catch { return []; }
}
function snapshot() {
  if (volatile !== null) return volatile;
  try { return window.localStorage.getItem(readingListKey) || "[]"; } catch { return "[]"; }
}
function subscribe(notify: () => void) {
  const changed = (event: StorageEvent) => { if (event.key === readingListKey || event.key === null) { volatile = null; notify(); } };
  window.addEventListener("storage", changed);
  window.addEventListener(eventName, notify);
  return () => { window.removeEventListener("storage", changed); window.removeEventListener(eventName, notify); };
}
export function useReadingList() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "");
  return { ids: decodeReadingList(raw), ready: raw !== "" };
}
export function toggleReadingList(id: PublishedKind) {
  const current = decodeReadingList(snapshot());
  const saved = !current.includes(id);
  const next = JSON.stringify(saved ? [...current, id] : current.filter(item => item !== id));
  let persisted = true;
  try { window.localStorage.setItem(readingListKey, next); volatile = null; } catch { volatile = next; persisted = false; }
  window.dispatchEvent(new Event(eventName));
  return { saved, persisted };
}

"use client";

import { localDataKeys, restoredKeys, workspaceRestoredEvent } from "@/lib/local-data";
import { useSyncExternalStore } from "react";
import {canonicalReadingId,readingItem} from "@/lib/reading-catalogue";

export const readingListKey = localDataKeys.reading;
const eventName = "ronaldo-reading-list-change";
let volatile: string | null = null;
export function decodeReadingList(raw: string) {
  if (raw.length > 12000) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return [...new Set(value.filter((id): id is string => typeof id === "string" && !!readingItem(id)).map(canonicalReadingId))];
  } catch { return []; }
}
function snapshot() {
  if (volatile !== null) return volatile;
  try { return window.localStorage.getItem(readingListKey) || "[]"; } catch { return "[]"; }
}
function subscribe(notify: () => void) {
  const changed = (event: StorageEvent) => { if (event.key === readingListKey || event.key === null) { volatile = null; notify(); } };
  const restore = (event: Event) => { if (restoredKeys(event).includes(readingListKey)) { volatile = null; notify(); } };
  window.addEventListener(workspaceRestoredEvent, restore); window.addEventListener("storage", changed);
  window.addEventListener(eventName, notify);
  return () => { window.removeEventListener(workspaceRestoredEvent, restore);  window.removeEventListener("storage", changed); window.removeEventListener(eventName, notify); };
}
export function useReadingList() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "");
  return { ids: decodeReadingList(raw), ready: raw !== "" };
}
export function toggleReadingList(id: string) {
  id=canonicalReadingId(id);
  if(!readingItem(id))return {saved:false,persisted:false};
  const current = decodeReadingList(snapshot());
  const saved = !current.includes(id);
  const next = JSON.stringify(saved ? [...current, id] : current.filter(item => item !== id));
  let persisted = true;
  try { window.localStorage.setItem(readingListKey, next); volatile = null; } catch { volatile = next; persisted = false; }
  window.dispatchEvent(new Event(eventName));
  return { saved, persisted };
}

export function saveReadingItems(ids:readonly string[]){const current=decodeReadingList(snapshot()),valid=ids.map(canonicalReadingId).filter(id=>!!readingItem(id)),next=[...new Set([...current,...valid])];let persisted=true;try{localStorage.setItem(readingListKey,JSON.stringify(next));volatile=null;}catch{volatile=JSON.stringify(next);persisted=false;}window.dispatchEvent(new Event(eventName));return{added:next.length-current.length,persisted};}

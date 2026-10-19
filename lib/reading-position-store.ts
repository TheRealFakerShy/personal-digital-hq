"use client";
import { useSyncExternalStore } from "react";
import { localDataKeys, restoredKeys, workspaceRestoredEvent } from "@/lib/local-data";
import { cleanReadingPosition, decodeReadingPositions, validReadingPosition, type ReadingPosition } from "@/lib/reading-positions";
const key = localDataKeys.positions, change = "ljl-reading-positions-change";
let volatile: string | null = null;
function snapshot() { if (volatile !== null) return volatile; try { return localStorage.getItem(key) || "[]"; } catch { return "[]"; } }
function subscribe(notify: () => void) {
  const storage = (event: StorageEvent) => { if (event.key === key || event.key === null) { volatile = null; notify(); } };
  const restore = (event: Event) => { if (restoredKeys(event).includes(key)) { volatile = null; notify(); } };
  window.addEventListener("storage", storage); window.addEventListener(change, notify); window.addEventListener(workspaceRestoredEvent, restore);
  return () => { window.removeEventListener("storage", storage); window.removeEventListener(change, notify); window.removeEventListener(workspaceRestoredEvent, restore); };
}
export function useReadingPositions() { const raw = useSyncExternalStore(subscribe, snapshot, () => ""); return { positions: decodeReadingPositions(raw), ready: raw !== "" }; }
function write(positions: ReadingPosition[]) { const raw = JSON.stringify(positions); let persisted = true; try { localStorage.setItem(key, raw); volatile = null; } catch { volatile = raw; persisted = false; } window.dispatchEvent(new Event(change)); return persisted; }
export function saveReadingPosition(position: ReadingPosition) { if (!validReadingPosition(position)) return { ok: false, persisted: false }; const current = decodeReadingPositions(snapshot()).filter(item => item.path !== position.path); return { ok: true, persisted: write([cleanReadingPosition(position), ...current]) }; }
export function removeReadingPosition(path: string) { return write(decodeReadingPositions(snapshot()).filter(item => item.path !== path)); }

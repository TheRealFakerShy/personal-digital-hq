"use client";
import { useSyncExternalStore } from "react";
import { cleanDecisionRecord, decisionLimit, readDecisionJournal, type DecisionRecord } from "@/lib/decision-journal";
import { localDataKeys, restoredKeys, workspaceRestoredEvent } from "@/lib/local-data";
const key = localDataKeys.decisions, change = "ljl-decision-journal-change";
let volatile: string | null = null;
function snapshot() { if (volatile !== null) return volatile; try { return localStorage.getItem(key) || "[]"; } catch { return "[]"; } }
function subscribe(notify: () => void) {
  const storage = (event: StorageEvent) => { if (event.key === key || event.key === null) { volatile = null; notify(); } }, restore = (event: Event) => { if (restoredKeys(event).includes(key)) { volatile = null; notify(); } };
  window.addEventListener("storage", storage); window.addEventListener(change, notify); window.addEventListener(workspaceRestoredEvent, restore);
  return () => { window.removeEventListener("storage", storage); window.removeEventListener(change, notify); window.removeEventListener(workspaceRestoredEvent, restore); };
}
export function useDecisionJournal() { const raw = useSyncExternalStore(subscribe, snapshot, () => ""); try { return { entries: readDecisionJournal(raw || null), ready: raw !== "", invalid: false }; } catch { return { entries: [] as DecisionRecord[], ready: raw !== "", invalid: true }; } }
function write(entries: DecisionRecord[]) { const raw = JSON.stringify(entries); let persisted = true; try { localStorage.setItem(key, raw); volatile = null; } catch { volatile = raw; persisted = false; } window.dispatchEvent(new Event(change)); return persisted; }
export function keepDecision(entry: DecisionRecord): { ok: boolean; persisted: boolean } {
  const clean = cleanDecisionRecord(entry); if (!clean) return { ok: false, persisted: false };
  try { const current = readDecisionJournal(snapshot()); if (current.some(item => item.id === clean.id)) return { ok: true, persisted: volatile === null }; if (current.length >= decisionLimit) return { ok: false, persisted: false }; return { ok: true, persisted: write([clean, ...current]) }; } catch { return { ok: false, persisted: false }; }
}
export function removeDecision(id: string) { try { return { ok: true, persisted: write(readDecisionJournal(snapshot()).filter(entry => entry.id !== id)) }; } catch { return { ok: false, persisted: false }; } }

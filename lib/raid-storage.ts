"use client";
import { localDataKeys, restoredKeys, workspaceRestoredEvent } from "@/lib/local-data";
import { useSyncExternalStore } from "react";
import { decodeRaidPlans, validRaidPlan, type RaidPlan } from "@/lib/raid-desk";
export const raidPlanKey = localDataKeys.raids;
const eventName = "ljl-raid-plans-change";
let volatile: string | null = null;
function snapshot() { if (volatile !== null) return volatile; try { return localStorage.getItem(raidPlanKey) || "[]"; } catch { return "[]"; } }
function subscribe(notify: () => void) { const changed = (event: StorageEvent) => { if (event.key === raidPlanKey || event.key === null) { volatile = null; notify(); } }; const restore = (event: Event) => { if (restoredKeys(event).includes(raidPlanKey)) { volatile = null; notify(); } };
  window.addEventListener(workspaceRestoredEvent, restore); window.addEventListener("storage", changed); window.addEventListener(eventName, notify); return () => { window.removeEventListener(workspaceRestoredEvent, restore);  window.removeEventListener("storage", changed); window.removeEventListener(eventName, notify); }; }
export function useRaidPlans() { const raw = useSyncExternalStore(subscribe, snapshot, () => ""); return { plans: decodeRaidPlans(raw), ready: raw !== "" }; }
function write(plans: RaidPlan[]) { const raw = JSON.stringify(plans); let persisted = true; try { localStorage.setItem(raidPlanKey, raw); volatile = null; } catch { volatile = raw; persisted = false; } window.dispatchEvent(new Event(eventName)); return persisted; }
export function saveRaidPlan(plan: RaidPlan) { if (!validRaidPlan(plan)) return { ok: false, persisted: false }; return { ok: true, persisted: write([...decodeRaidPlans(snapshot()).filter(item => item.encounter !== plan.encounter), plan]) }; }
export function removeRaidPlan(encounter: string) { return write(decodeRaidPlans(snapshot()).filter(item => item.encounter !== encounter)); }

"use client";
import { fetchRaceSnapshot, validRaceSnapshot, type RaceSnapshot } from "@/lib/race-weekend";
const cacheKey = "ronaldo-race-snapshot-v1", ttl = 15 * 60000;
let cached: RaceSnapshot | null = null, pending: Promise<RaceSnapshot> | null = null, blockedUntil = 0;
export async function refreshRaceSnapshot(now = Date.now()) {
  if (pending) return pending;
  if (!cached) { try { const stored = JSON.parse(sessionStorage.getItem(cacheKey) || "null"); if (validRaceSnapshot(stored)) cached = stored; } catch {} }
  if (cached && now - Date.parse(cached.checkedAt) >= 0 && now - Date.parse(cached.checkedAt) < ttl) return cached;
  if (now < blockedUntil) throw new Error("cooldown");
  const abort = new AbortController(), timer = setTimeout(() => abort.abort(), 12000);
  pending = fetchRaceSnapshot(now, abort.signal).then(data => { cached = data; try { sessionStorage.setItem(cacheKey, JSON.stringify(data)); } catch {} return data; }).catch(error => { blockedUntil = now + 60000; throw error; }).finally(() => { clearTimeout(timer); pending = null; });
  return pending;
}

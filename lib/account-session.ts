import { accountUser, type AccountUser } from "@/lib/account-api";
const userKey = "WALINE_USER", serverKey = "ljl-community-session-server";
// Waline 3.16.1's storage contract; keep this adapter pinned and covered by compatibility checks.
export function readAccountSession(server: string, storage: Pick<Storage, "getItem">): AccountUser | null {
  try { if (storage.getItem(serverKey) !== server) return null; const raw = storage.getItem(userKey); return raw && raw.length <= 8192 ? accountUser(JSON.parse(raw)) : null; } catch { return null; }
}
export function writeAccountSession(server: string, user: AccountUser, storage: Pick<Storage, "setItem" | "removeItem">): boolean {
  try { storage.setItem(serverKey, server); storage.setItem(userKey, JSON.stringify(user)); return true; } catch { try { storage.removeItem(userKey); storage.removeItem(serverKey); } catch { /* Storage can be unavailable. */ } return false; }
}
export function clearAccountSession(storage: Pick<Storage, "removeItem">): boolean {
  try { storage.removeItem(userKey); storage.removeItem(serverKey); return true; } catch { return false; }
}
export function announceAccountSession() { try { window.dispatchEvent(new StorageEvent("storage", { key: userKey, newValue: localStorage.getItem(userKey), storageArea: localStorage })); } catch { /* Storage can be unavailable. */ } window.dispatchEvent(new Event("ljl-community-session")); }

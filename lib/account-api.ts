import { communityServer } from "@/lib/community";
import type { Locale } from "@/lib/site";

export type AccountUser = { objectId: string; display_name: string; email: string; token: string };
export type AccountAction = "login" | "register" | "reset" | "session";
export class AccountError extends Error {
  constructor(public kind: "unavailable" | "network" | "rejected" | "invalid" | "expired", public status = 0) { super(kind); }
}
export function accountUser(value: unknown, token?: string): AccountUser | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>, t = token ?? v.token, id = typeof v.objectId === "number" && Number.isSafeInteger(v.objectId) && v.objectId > 0 ? String(v.objectId) : v.objectId;
  if (typeof id !== "string" || !id || id.length > 128 || typeof v.display_name !== "string" || v.display_name.length > 120 || typeof v.email !== "string" || v.email.length > 254 || typeof t !== "string" || !t || t.length > 4096) return null;
  return { objectId: id, display_name: v.display_name, email: v.email, token: t };
}
export function accountInput(action: AccountAction, data: Record<string, unknown>): Record<string, string> | null {
  if (action === "session") return {};
  if (typeof data.email !== "string" || data.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) return null;
  const result: Record<string, string> = { email: data.email.trim() };
  if (action === "reset") return result;
  if (typeof data.password !== "string" || data.password.length > 256 || data.password.length < (action === "register" ? 12 : 1)) return null;
  result.password = data.password;
  if (action === "register") {
    if (typeof data.display_name !== "string" || !data.display_name.trim() || data.display_name.trim().length > 80 || data.confirm !== data.password) return null;
    result.display_name = data.display_name.trim();
  } else if (data.code) {
    if (typeof data.code !== "string" || !/^\d{6}$/.test(data.code)) return null;
    result.code = data.code;
  }
  return result;
}
// The configured service is the only credential destination. No URL is accepted from a fragment or form.
export async function accountRequest(server: string | null, action: AccountAction, input: Record<string, unknown>, locale: Locale, signal?: AbortSignal, token?: string, request: typeof fetch = fetch): Promise<unknown> {
  if (!server || communityServer(server) !== server) throw new AccountError("unavailable");
  const data = accountInput(action, input); if (!data) throw new AccountError("invalid");
  if (action === "session" && (!token || token.length > 4096)) throw new AccountError("expired");
  const endpoint = action === "register" ? "user" : action === "reset" ? "user/password" : "token";
  const method = action === "session" ? "GET" : action === "reset" ? "PUT" : "POST";
  let response: Response;
  try {
    response = await request(`${server}/api/${endpoint}?lang=${locale === "zh" ? "zh-CN" : "en"}`, { method, credentials: "omit", redirect: "error", cache: "no-store", referrerPolicy: "no-referrer", signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(12000)]) : AbortSignal.timeout(12000), headers: { Accept: "application/json", ...(method !== "GET" ? { "Content-Type": "application/json" } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) }, ...(method !== "GET" ? { body: JSON.stringify(data) } : {}) });
  } catch { throw new AccountError("network"); }
  let body: unknown; try { body = await response.json(); } catch { throw new AccountError("network"); }
  if (!response.ok || !body || typeof body !== "object" || (body as { errno?: unknown }).errno !== 0) throw new AccountError(action === "session" && [400, 401, 403].includes(response.status) ? "expired" : "rejected", response.status);
  return (body as { data?: unknown }).data;
}

import { validateWorkspace, type Workspace } from "@/lib/workspace";
export const workspaceFileLimit = 4 * 1024 * 1024;
const iterations = 250000, encoder = new TextEncoder(), aad = encoder.encode("LJL workspace / v1 / AES-256-GCM / PBKDF2-SHA-256 / 250000");
export const validBackupPassword = (password: string) => password.length >= 12 && password.length <= 256;
function bytes64(bytes: Uint8Array) { let binary = ""; for (let i = 0; i < bytes.length; i += 16000) binary += String.fromCharCode(...bytes.subarray(i, i + 16000)); return btoa(binary); }
function from64(value: unknown): Uint8Array<ArrayBuffer> { if (typeof value !== "string" || value.length > workspaceFileLimit || (value.length % 4 !== 0 || !/^[A-Za-z0-9+/]*={0,2}$/.test(value))) throw new Error("format"); const result = Uint8Array.from(atob(value), character => character.charCodeAt(0)); if (bytes64(result) !== value) throw new Error("format"); return result; }
async function key(password: string, salt: Uint8Array<ArrayBuffer>, usage: KeyUsage) {
  if (!validBackupPassword(password) || !globalThis.crypto?.subtle) throw new Error("password-or-crypto");
  const material = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations }, material, { name: "AES-GCM", length: 256 }, false, [usage]);
}
export async function encryptWorkspace(workspace: Workspace, password: string) {
  const payload = encoder.encode(JSON.stringify(validateWorkspace(workspace))); if (payload.length > 2 * 1024 * 1024) throw new Error("size");
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), secret = await key(password, salt, "encrypt");
  const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: aad, tagLength: 128 }, secret, payload);
  return JSON.stringify({ kind: "ljl-encrypted-workspace", version: 1, cipher: "AES-256-GCM", kdf: "PBKDF2-SHA-256", iterations, salt: bytes64(salt), iv: bytes64(iv), data: bytes64(new Uint8Array(ciphertext)) }, null, 2) + "\n";
}
export async function decryptWorkspace(raw: string, password: string): Promise<Workspace> {
  if (raw.length > workspaceFileLimit) throw new Error("size"); const input = JSON.parse(raw);
  if (!input || input.kind !== "ljl-encrypted-workspace" || input.version !== 1 || input.cipher !== "AES-256-GCM" || input.kdf !== "PBKDF2-SHA-256" || input.iterations !== iterations) throw new Error("format");
  const salt = from64(input.salt), iv = from64(input.iv), data = from64(input.data); if (salt.length !== 16 || iv.length !== 12 || data.length < 16 || data.length > 2 * 1024 * 1024 + 16) throw new Error("format");
  const secret = await key(password, salt, "decrypt"), payload = await crypto.subtle.decrypt({ name: "AES-GCM", iv, additionalData: aad, tagLength: 128 }, secret, data);
  return validateWorkspace(JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(payload)));
}

"use client";
import { useSyncExternalStore } from "react";
import { commentDraftUpdate, decodeCommentDrafts } from "@/lib/community";
export const commentDraftKey = "ljl-comment-drafts-v1";
const eventName = "ljl-comment-drafts-change";
let volatile: string | null = null;
function snapshot() { if (volatile !== null) return volatile; try { return localStorage.getItem(commentDraftKey) || "[]"; } catch { return "[]"; } }
function subscribe(notify: () => void) {
  const changed = (event: StorageEvent) => { if (event.key === commentDraftKey || event.key === null) { volatile = null; notify(); } };
  window.addEventListener("storage", changed); window.addEventListener(eventName, notify);
  return () => { window.removeEventListener("storage", changed); window.removeEventListener(eventName, notify); };
}
export function useCommentDrafts() { const raw = useSyncExternalStore(subscribe, snapshot, () => ""); return { drafts: decodeCommentDrafts(raw), ready: raw !== "" }; }
function write(raw: string) {
  let persisted = true;
  try { localStorage.setItem(commentDraftKey, raw); volatile = null; } catch { volatile = raw; persisted = false; }
  window.dispatchEvent(new Event(eventName)); return persisted;
}
export function saveCommentDraft(path: string, text: string) {
  const next = commentDraftUpdate(decodeCommentDrafts(snapshot()), path, text, new Date().toISOString());
  return next ? { ok: true, persisted: write(JSON.stringify(next)) } : { ok: false, persisted: false };
}
export function removeCommentDraft(path: string) { return write(JSON.stringify(decodeCommentDrafts(snapshot()).filter(draft => draft.path !== path))); }

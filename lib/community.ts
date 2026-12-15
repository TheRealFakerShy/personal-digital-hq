import { tidePath } from "@/lib/tideglass";
import { reelPath } from "@/lib/reel";
import { nightPath } from "@/lib/night-lines";
import { finishPath } from "@/lib/finish-camera";
import { cellPath } from "@/lib/cell-studio";
import { routePath } from "@/lib/route-weaver";
import { linkagePath } from "@/lib/linkage-atelier";
import { rhythmPath } from "@/lib/rhythm-loom";
import { fractalPath } from "@/lib/fractal-voyage";
import { photonPath } from "@/lib/photon-relay";
import { wavePath } from "@/lib/wave-observatory";
import { foundryPath } from "@/lib/form-foundry";
import { echoPath } from "@/lib/echo-atlas";
import { gardenPath } from "@/lib/signal-garden";
import { weavePath } from "@/lib/network-weave";
import { filmPath } from "@/lib/race-film-entry";
import { framePath } from "@/lib/frame-studio";
import { lastSignalPath } from "@/lib/last-signal";
import { windTunnelPath } from "@/lib/decision-wind-tunnel";
import { deskPath } from "@/lib/experiment-record";
import { districtPath } from "@/lib/district-route";
import { resiliencePath } from "@/lib/resilience-route";
import { relayPath } from "@/lib/flow-relay";
import { lifeNotes } from "@/lib/life-notes";
import { publishedContent } from "@/lib/published-content";

export const discussionPaths = [...new Set([
  finishPath,
  tidePath,
  reelPath,
  nightPath,
  cellPath,
  routePath,
  linkagePath,
  rhythmPath,
  fractalPath,
  photonPath,
  wavePath,
  foundryPath,
  echoPath,
  gardenPath,
  windTunnelPath,
  relayPath,
  resiliencePath,
  districtPath,
  deskPath,
  lastSignalPath,
  framePath,
  filmPath,
  weavePath,
  "/explore/field-archive",
  "/explore/learning-atlas",
  "/explore/route-builder",
  "/explore/experiment-cards",
  "/explore/data-studio",
  "/life/shade-studio",
  "/life/transit-lab",
  "/life/contour-press",
  "/gaming/fishing-window-lab",
  "/life/light-studio",
  "/life/mix-room",
  "/work/queue-studio",
  "/work/microgrid",
  "/life/pulse-loom",
  "/gaming/gravity-sling",
  "/formula-1/stewards-room",
  "/formula-1/live-strategy",
  "/formula-1/weather-lab",
  "/formula-1/race-garage",
  "/formula-1/championship",
  "/formula-1/strategy-review",
  "/formula-1/race-weekend",
  "/formula-1/qualifying-desk",
  "/formula-1/circuit-workshop",
  "/formula-1/race-vault",
  "/formula-1/apex-circuit",
  "/formula-1/stint-studio",
  "/gaming/clockwork-trails",
  "/work/bayes-lens",
  "/life/orbit-studio",
  "/work/project-loom",
  "/life/sound-room",
  "/life/edition-atelier",
  "/formula-1/season-run-in",
  "/life/time-bridge", "/work/service-flow", "/work/ocbc", "/work/upclose",
  ...lifeNotes.map(note => note.href), ...publishedContent.map(item => item.path),
  "/explore/concept-routes",
  "/work/decision-cases", "/work/project-comparison", "/exhibition", "/work/negotiation-room", "/work/offer-studio", "/work/from-grid-to-bricks", "/life/start-sequence", "/work/evidence-studio", "/work/negotiation", "/life/singapore", "/work/requirements-to-rules", "/work/sustainable-education", "/work/service-planning", "/work/urban-systems", "/work/decision-theatre",
  "/formula-1/pit-wall", "/gaming/art-notebook", "/gaming/raid-desk", "/gaming/gear-lab", "/gaming/fish-watch", "/formula-1/telemetry", "/life/city-observatory", "/life/play",
])];
export function discussionPath(input: string): string | null {
  const path = input.split(/[?#]/, 1)[0].replace(/^\/zh(?=\/)/, "").replace(/\/+$/, "");
  return discussionPaths.includes(path) ? path : null;
}
export function communityServer(input: string): string | null {
  try {
    const url = new URL(input.trim());
    if (url.protocol !== "https:" || url.username || url.password || /[?#]/.test(url.href) || !url.hostname.includes(".") || /(?:^|\.)(?:localhost|invalid|example|local)$/.test(url.hostname)) return null;
    return url.href.replace(/\/+$/, "");
  } catch { return null; }
}
export function communityLoginURL(server: string | null, locale: string) {
  return server ? `${server}/ui/login?lng=${locale === "zh" ? "zh-CN" : "en"}` : null;
}
export const commentLimit = 1600;
export type CommentDraft = { path: string; text: string; savedAt: string };
export function decodeCommentDrafts(raw: string): CommentDraft[] {
  if (raw.length > 120000) return [];
  try {
    const value: unknown = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    const drafts = new Map<string, CommentDraft>();
    for (const item of value.slice(0, discussionPaths.length)) {
      if (!item || typeof item !== "object") continue;
      const { path, text, savedAt } = item;
      if (typeof path !== "string" || discussionPath(path) !== path || typeof text !== "string" || !text.trim() || text.length > commentLimit || typeof savedAt !== "string" || !/^\d{4}-\d{2}-\d{2}T/.test(savedAt) || !Number.isFinite(Date.parse(savedAt))) continue;
      drafts.set(path, { path, text, savedAt });
    }
    return [...drafts.values()];
  } catch { return []; }
}
export function commentDraftUpdate(drafts: CommentDraft[], path: string, text: string, savedAt: string): CommentDraft[] | null {
  if (discussionPath(path) !== path || !text.trim() || text.length > commentLimit || !/^\d{4}-\d{2}-\d{2}T/.test(savedAt) || !Number.isFinite(Date.parse(savedAt))) return null;
  return [...drafts.filter(item => item.path !== path), { path, text, savedAt }];
}

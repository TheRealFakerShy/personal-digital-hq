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
import { shiftGridPath } from "@/lib/shift-grid";
import { filmPath } from "@/lib/race-film-entry";
import { framePath } from "@/lib/frame-studio";
import { lastSignalPath } from "@/lib/last-signal";
import { windTunnelPath } from "@/lib/decision-wind-tunnel";
import { deskPath } from "@/lib/experiment-record";
import { districtPath } from "@/lib/district-route";
import { resiliencePath } from "@/lib/resilience-route";
import { relayPath } from "@/lib/flow-relay";
import { lifeNotes } from "@/lib/life-notes";
import type { MetadataRoute } from "next";
import { routes, siteUrl } from "@/lib/site";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const sectionPages = ["", ...routes].flatMap((route) => ["", "/zh"].map((locale) => {
    const path = route ? `${locale}/${route}` : locale || "/";
    return { url: `${siteUrl}${path}`, changeFrequency: "monthly" as const, priority: route ? 0.7 : 1 };
  }));
  const caseStudies = [windTunnelPath, "/zh" + windTunnelPath, "/life/contour-press", "/zh/life/contour-press", "/work/microgrid", "/zh/work/microgrid", "/life/transit-lab", "/zh/life/transit-lab", "/formula-1/stewards-room", "/zh/formula-1/stewards-room", "/formula-1/live-strategy", "/zh/formula-1/live-strategy", "/formula-1/weather-lab", "/zh/formula-1/weather-lab", "/formula-1/race-garage", "/zh/formula-1/race-garage", "/formula-1/championship", "/zh/formula-1/championship", "/explore/concept-routes", "/zh/explore/concept-routes", "/work/decision-cases", "/zh/work/decision-cases", "/formula-1/strategy-review", "/zh/formula-1/strategy-review", "/explore/experiment-cards", "/zh/explore/experiment-cards", "/explore/route-builder", "/zh/explore/route-builder", "/formula-1/race-weekend", "/zh/formula-1/race-weekend", "/explore/learning-atlas", "/zh/explore/learning-atlas", "/life/shade-studio", "/zh/life/shade-studio", "/formula-1/qualifying-desk", "/zh/formula-1/qualifying-desk", "/gaming/fishing-window-lab", "/zh/gaming/fishing-window-lab", "/explore/field-archive", "/zh/explore/field-archive", "/explore/data-studio", "/zh/explore/data-studio", "/life/light-studio", "/zh/life/light-studio", "/life/mix-room", "/zh/life/mix-room", "/work/queue-studio", "/zh/work/queue-studio", "/life/pulse-loom", "/zh/life/pulse-loom", "/gaming/gravity-sling", "/zh/gaming/gravity-sling", "/formula-1/circuit-workshop", "/zh/formula-1/circuit-workshop", "/formula-1/race-vault", "/zh/formula-1/race-vault", "/formula-1/apex-circuit", "/zh/formula-1/apex-circuit", "/formula-1/stint-studio", "/zh/formula-1/stint-studio", "/gaming/clockwork-trails", "/zh/gaming/clockwork-trails", "/work/bayes-lens", "/zh/work/bayes-lens", "/life/orbit-studio", "/zh/life/orbit-studio", "/work/project-loom", "/zh/work/project-loom", "/life/sound-room", "/zh/life/sound-room", "/life/edition-atelier", "/zh/life/edition-atelier", "/formula-1/season-run-in", "/zh/formula-1/season-run-in", "/life/time-bridge", "/zh/life/time-bridge", "/work/service-flow", "/zh/work/service-flow", "/work/ocbc", "/zh/work/ocbc", "/work/upclose", "/zh/work/upclose", "/gaming/gear-lab", "/zh/gaming/gear-lab", "/work/project-comparison", "/zh/work/project-comparison","/work/negotiation-room", "/zh/work/negotiation-room","/exhibition", "/zh/exhibition","/work/offer-studio", "/zh/work/offer-studio","/work/from-grid-to-bricks", "/zh/work/from-grid-to-bricks","/work/evidence-studio", "/zh/work/evidence-studio", "/work/negotiation", "/zh/work/negotiation", "/life/singapore", "/zh/life/singapore", "/formula-1/pit-wall", "/zh/formula-1/pit-wall", "/account", "/zh/account", "/gaming/raid-desk", "/zh/gaming/raid-desk", "/work/decision-theatre", "/zh/work/decision-theatre", "/work/service-planning", "/zh/work/service-planning", "/work/urban-systems", "/zh/work/urban-systems", "/work/sustainable-education", "/zh/work/sustainable-education", "/gaming/art-notebook", "/zh/gaming/art-notebook", "/formula-1/telemetry", "/zh/formula-1/telemetry", "/gaming/fish-watch", "/zh/gaming/fish-watch", "/work/requirements-to-rules", "/zh/work/requirements-to-rules", "/cv/english", "/cv/chinese", "/zh/cv/english", "/zh/cv/chinese", "/explore", "/zh/explore", "/work/kopi-and-co", "/zh/work/kopi-and-co", "/gaming/windows-and-chance", "/zh/gaming/windows-and-chance", "/formula-1/the-cost-of-a-stop", "/zh/formula-1/the-cost-of-a-stop"].map((path) => ({ url: `${siteUrl}${path}`, changeFrequency: "monthly" as const, priority: 0.8 }));
  const notes = [weavePath, shiftGridPath, filmPath, framePath, lastSignalPath, deskPath, districtPath, resiliencePath, relayPath, ...lifeNotes.map(note => note.href), "/life/start-sequence", "/life/play", "/life/city-observatory"].flatMap(path => ["", "/zh"].map(prefix => ({url:`${siteUrl}${prefix}${path}`,changeFrequency:"monthly" as const,priority:0.8})));
  const gardens = [gardenPath, "/zh" + gardenPath].map(path => ({ url: `${siteUrl}${path}`, changeFrequency: "monthly" as const, priority: 0.8 }));
  const echoes = [echoPath, "/zh" + echoPath].map(path => ({ url: `${siteUrl}${path}`, changeFrequency: "monthly" as const, priority: 0.8 }));
  const forms = [foundryPath, "/zh" + foundryPath].map(path => ({ url: `${siteUrl}${path}`, changeFrequency: "monthly" as const, priority: 0.8 }));
  return [...sectionPages, ...caseStudies, ...notes, ...gardens, ...echoes, ...forms, ...[reelPath, "/zh"+reelPath, nightPath, "/zh" + nightPath, finishPath, "/zh" + finishPath, cellPath, "/zh" + cellPath, routePath, "/zh" + routePath, linkagePath, "/zh" + linkagePath, rhythmPath, "/zh" + rhythmPath, fractalPath, "/zh" + fractalPath, photonPath, "/zh" + photonPath, wavePath, "/zh" + wavePath].map(path => ({ url: `${siteUrl}${path}`, changeFrequency: "monthly" as const, priority: 0.8 }))];
}

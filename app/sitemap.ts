import { lifeNotes } from "@/lib/life-notes";
import type { MetadataRoute } from "next";
import { routes, siteUrl } from "@/lib/site";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  const sectionPages = ["", ...routes].flatMap((route) => ["", "/zh"].map((locale) => {
    const path = route ? `${locale}/${route}` : locale || "/";
    return { url: `${siteUrl}${path}`, changeFrequency: "monthly" as const, priority: route ? 0.7 : 1 };
  }));
  const caseStudies = ["/life/pulse-loom", "/zh/life/pulse-loom", "/gaming/gravity-sling", "/zh/gaming/gravity-sling", "/formula-1/race-vault", "/zh/formula-1/race-vault", "/formula-1/apex-circuit", "/zh/formula-1/apex-circuit", "/formula-1/stint-studio", "/zh/formula-1/stint-studio", "/gaming/clockwork-trails", "/zh/gaming/clockwork-trails", "/work/bayes-lens", "/zh/work/bayes-lens", "/life/orbit-studio", "/zh/life/orbit-studio", "/work/project-loom", "/zh/work/project-loom", "/life/sound-room", "/zh/life/sound-room", "/life/edition-atelier", "/zh/life/edition-atelier", "/formula-1/season-run-in", "/zh/formula-1/season-run-in", "/life/time-bridge", "/zh/life/time-bridge", "/work/service-flow", "/zh/work/service-flow", "/work/ocbc", "/zh/work/ocbc", "/work/upclose", "/zh/work/upclose", "/gaming/gear-lab", "/zh/gaming/gear-lab", "/work/project-comparison", "/zh/work/project-comparison","/work/negotiation-room", "/zh/work/negotiation-room","/exhibition", "/zh/exhibition","/work/offer-studio", "/zh/work/offer-studio","/work/from-grid-to-bricks", "/zh/work/from-grid-to-bricks","/work/evidence-studio", "/zh/work/evidence-studio", "/work/negotiation", "/zh/work/negotiation", "/life/singapore", "/zh/life/singapore", "/formula-1/pit-wall", "/zh/formula-1/pit-wall", "/account", "/zh/account", "/gaming/raid-desk", "/zh/gaming/raid-desk", "/work/decision-theatre", "/zh/work/decision-theatre", "/work/service-planning", "/zh/work/service-planning", "/work/urban-systems", "/zh/work/urban-systems", "/work/sustainable-education", "/zh/work/sustainable-education", "/gaming/art-notebook", "/zh/gaming/art-notebook", "/formula-1/telemetry", "/zh/formula-1/telemetry", "/gaming/fish-watch", "/zh/gaming/fish-watch", "/work/requirements-to-rules", "/zh/work/requirements-to-rules", "/cv/english", "/cv/chinese", "/zh/cv/english", "/zh/cv/chinese", "/explore", "/zh/explore", "/work/kopi-and-co", "/zh/work/kopi-and-co", "/gaming/windows-and-chance", "/zh/gaming/windows-and-chance", "/formula-1/the-cost-of-a-stop", "/zh/formula-1/the-cost-of-a-stop"].map((path) => ({ url: `${siteUrl}${path}`, changeFrequency: "monthly" as const, priority: 0.8 }));
  const notes = [...lifeNotes.map(note => note.href), "/life/start-sequence", "/life/play", "/life/city-observatory"].flatMap(path => ["", "/zh"].map(prefix => ({url:`${siteUrl}${prefix}${path}`,changeFrequency:"monthly" as const,priority:0.8})));
  return [...sectionPages, ...caseStudies, ...notes];
}



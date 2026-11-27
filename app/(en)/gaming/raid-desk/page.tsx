import { ResilienceChapterLink } from "@/components/resilience/resilience-feature";
import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { RaidDesk } from "@/components/gaming/raid-desk";
export const metadata: Metadata = {"title": "Heavyweight Raid Desk · CN Guides & Preparation", "description": "M9S–M12S CN guide links, party-variant checks and a local preparation notebook.", "alternates": {"canonical": "/gaming/raid-desk", "languages": {"en": "/gaming/raid-desk", "zh-CN": "/zh/gaming/raid-desk"}}};
export default function Page() { return <SiteShell locale="en" route="gaming" alternateHref="/zh/gaming/raid-desk"><RaidDesk locale="en" /><div className="exhibition-directory-entry"><ResilienceChapterLink locale="en" topic="gaming"/></div></SiteShell>; }

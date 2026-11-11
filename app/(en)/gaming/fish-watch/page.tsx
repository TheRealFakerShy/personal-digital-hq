import { FishingSessionPlanner } from "@/components/gaming/fishing-session";
import { FishingWindowLabEntry } from "@/components/gaming/fishing-window-lab-case";
import { FishingFieldGuide } from "@/components/gaming/fishing-field-guide";
import type { Metadata } from "next";
import { FishingWindowDesk } from "@/components/gaming/fishing-window-desk";
import { SiteShell } from "@/components/site-shell";
export const metadata: Metadata = { title: "Legendary Fish Watch", description: "Plan target windows, compare arrival delays and preparation against a fixed deadline, and explore 36 legendary fish with timing and setup guides.", alternates: { canonical: "/gaming/fish-watch", languages: { en: "/gaming/fish-watch", "zh-CN": "/zh/gaming/fish-watch" } } };
export default function Page() { return <SiteShell locale="en" route="gaming" alternateHref="/zh/gaming/fish-watch"><div className="fish-watch-page"><header data-motion-scene="hero"><p className="eyebrow">FFXIV / 2.0–7.55</p><h1>Legendary Fish Watch</h1></header><FishingSessionPlanner locale="en"/><FishingWindowDesk locale="en" full/><FishingWindowLabEntry locale="en"/><FishingFieldGuide locale="en"/></div></SiteShell>; }

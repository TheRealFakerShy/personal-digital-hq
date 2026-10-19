import { FishingFieldGuide } from "@/components/gaming/fishing-field-guide";
import type { Metadata } from "next";
import { FishingWindowDesk } from "@/components/gaming/fishing-window-desk";
import { SiteShell } from "@/components/site-shell";
export const metadata: Metadata = { title: "Legendary Fish Watch", description: "A native FFXIV clock for all 36 legendary fish, weather windows, prerequisites and a personal watchlist.", alternates: { canonical: "/gaming/fish-watch", languages: { en: "/gaming/fish-watch", "zh-CN": "/zh/gaming/fish-watch" } } };
export default function Page() { return <SiteShell locale="en" route="gaming" alternateHref="/zh/gaming/fish-watch"><div className="fish-watch-page"><header data-motion-scene="hero"><p className="eyebrow">FFXIV / 2.0–7.55</p><h1>Legendary Fish Watch</h1></header><FishingWindowDesk locale="en" full/><FishingFieldGuide locale="en"/></div></SiteShell>; }

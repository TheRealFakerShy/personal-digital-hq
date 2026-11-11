import { FishingSessionPlanner } from "@/components/gaming/fishing-session";
import { FishingWindowLabEntry } from "@/components/gaming/fishing-window-lab-case";
import { FishingFieldGuide } from "@/components/gaming/fishing-field-guide";
import type { Metadata } from "next";
import { FishingWindowDesk } from "@/components/gaming/fishing-window-desk";
import { SiteShell } from "@/components/site-shell";
export const metadata: Metadata = { title: "鱼皇时钟", description: "FF14 国服出钓规划与鱼皇看板：安排目标窗口，对照晚到与准备时长的影响，再核对 36 条鱼皇的天气、前置与钓法。", alternates: { canonical: "/zh/gaming/fish-watch", languages: { en: "/gaming/fish-watch", "zh-CN": "/zh/gaming/fish-watch" } } };
export default function Page() { return <SiteShell locale="zh" route="gaming" alternateHref="/gaming/fish-watch"><div className="fish-watch-page"><header data-motion-scene="hero"><p className="eyebrow">FFXIV / 2.0–7.55</p><h1>鱼皇时钟</h1></header><FishingSessionPlanner locale="zh"/><FishingWindowDesk locale="zh" full/><FishingWindowLabEntry locale="zh"/><FishingFieldGuide locale="zh"/></div></SiteShell>; }

import { FishingFieldGuide } from "@/components/gaming/fishing-field-guide";
import type { Metadata } from "next";
import { FishingWindowDesk } from "@/components/gaming/fishing-window-desk";
import { SiteShell } from "@/components/site-shell";
export const metadata: Metadata = { title: "鱼皇时钟", description: "FF14 国服鱼皇看板：36 条鱼皇的时间、天气、前置与收藏，以及我的最新捕鱼进度。", alternates: { canonical: "/zh/gaming/fish-watch", languages: { en: "/gaming/fish-watch", "zh-CN": "/zh/gaming/fish-watch" } } };
export default function Page() { return <SiteShell locale="zh" route="gaming" alternateHref="/gaming/fish-watch"><div className="fish-watch-page"><header data-motion-scene="hero"><p className="eyebrow">FFXIV / 2.0–7.55</p><h1>鱼皇时钟</h1></header><FishingWindowDesk locale="zh" full/><FishingFieldGuide locale="zh"/></div></SiteShell>; }

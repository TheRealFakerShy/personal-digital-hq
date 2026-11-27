import { ResilienceChapterLink } from "@/components/resilience/resilience-feature";
import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { RaidDesk } from "@/components/gaming/raid-desk";
export const metadata: Metadata = {"title": "重量级高难准备台 · 国服攻略与复盘", "description": "M9S—M12S 国服攻略入口、野队打法确认，以及可以保存和导出的准备记录。", "alternates": {"canonical": "/zh/gaming/raid-desk", "languages": {"en": "/gaming/raid-desk", "zh-CN": "/zh/gaming/raid-desk"}}};
export default function Page() { return <SiteShell locale="zh" route="gaming" alternateHref="/gaming/raid-desk"><RaidDesk locale="zh" /><div className="exhibition-directory-entry"><ResilienceChapterLink locale="zh" topic="gaming"/></div></SiteShell>; }

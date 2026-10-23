import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { BrandPlayCase } from "@/components/brand-play/brand-play-case";
export const metadata:Metadata={title:"从发车格，到积木桌。",description:"从 NUS 的 F1 × 乐高个人品牌分析出发，对照产品组合、车手巡游与三种参与路径。",alternates:{canonical:"/zh/work/from-grid-to-bricks",languages:{en:"/work/from-grid-to-bricks","zh-CN":"/zh/work/from-grid-to-bricks"}}};
export default function Page(){return <SiteShell locale="zh" route="work" alternateHref="/work/from-grid-to-bricks"><BrandPlayCase locale="zh"/></SiteShell>;}

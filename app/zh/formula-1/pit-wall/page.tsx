import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { PitWall } from "@/components/formula-1/pit-wall";
export const metadata: Metadata = { title: "F1 多情境决策台", description: "三套假设方案、三种条件：逐圈对照用时，检查最大遗憾值，并将选择带入策略实验台。", alternates: { canonical: "/zh/formula-1/pit-wall", languages: { en: "/formula-1/pit-wall", "zh-CN": "/zh/formula-1/pit-wall" } } };
export default function Page() { return <SiteShell locale="zh" route="formula-1" alternateHref="/formula-1/pit-wall"><PitWall locale="zh"/></SiteShell>; }

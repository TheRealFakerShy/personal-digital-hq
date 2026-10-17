import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { ServicePlanningCase } from "@/components/work/service-planning-case";
export const metadata: Metadata = { title: "服务、范围与成本", description: "展开 Bon Appétit 配送服务提案与我负责的成本管理章节，用虚构的挣值实验比较计划、完成量和实际支出。", alternates: { canonical: "/zh/work/service-planning", languages: { en: "/work/service-planning", "zh-CN": "/zh/work/service-planning" } } };
export default function Page() { return <SiteShell locale="zh" route="work" alternateHref="/work/service-planning"><ServicePlanningCase locale="zh"/></SiteShell>; }

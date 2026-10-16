import type { Metadata } from "next";
import { RequirementsCase } from "@/components/work/requirements-case";
import { SiteShell } from "@/components/site-shell";
export const metadata: Metadata = { title: "把一句需求，变成共同的理解", description: "需求分析与流程设计案例：把业务诉求、字段、原型与验收检查连接起来。", alternates: { canonical: "/zh/work/requirements-to-rules", languages: { en: "/work/requirements-to-rules", "zh-CN": "/zh/work/requirements-to-rules" } } };
export default function Page() { return <SiteShell locale="zh" route="work" alternateHref="/work/requirements-to-rules"><RequirementsCase locale="zh"/></SiteShell>; }

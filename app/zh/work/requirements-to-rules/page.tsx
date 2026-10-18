import type { Metadata } from "next";
import { RequirementsCase } from "@/components/work/requirements-case";
import { SiteShell } from "@/components/site-shell";
export const metadata: Metadata = { title: "把一句需求，变成共同的理解", description: "从杭州慧智的需求工作出发，串起六类交付物、规则变更对照与交接前的检查。", alternates: { canonical: "/zh/work/requirements-to-rules", languages: { en: "/work/requirements-to-rules", "zh-CN": "/zh/work/requirements-to-rules" } } };
export default function Page() { return <SiteShell locale="zh" route="work" alternateHref="/work/requirements-to-rules"><RequirementsCase locale="zh"/></SiteShell>; }

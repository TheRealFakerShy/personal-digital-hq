import type { Metadata } from "next";
import { RequirementsCase } from "@/components/work/requirements-case";
import { SiteShell } from "@/components/site-shell";
export const metadata: Metadata = { title: "From a Request to a Shared Understanding", description: "A requirements and process-design case with linked deliverables, a rule-change comparison and a handoff review.", alternates: { canonical: "/work/requirements-to-rules", languages: { en: "/work/requirements-to-rules", "zh-CN": "/zh/work/requirements-to-rules" } } };
export default function Page() { return <SiteShell locale="en" route="work" alternateHref="/zh/work/requirements-to-rules"><RequirementsCase locale="en"/></SiteShell>; }

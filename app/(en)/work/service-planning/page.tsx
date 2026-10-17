import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { ServicePlanningCase } from "@/components/work/service-planning-case";
export const metadata: Metadata = { title: "Service, Scope & Cost", description: "The Bon Appétit delivery proposal, my cost-management chapter, and a fictional earned-value comparison desk.", alternates: { canonical: "/work/service-planning", languages: { en: "/work/service-planning", "zh-CN": "/zh/work/service-planning" } } };
export default function Page() { return <SiteShell locale="en" route="work" alternateHref="/zh/work/service-planning"><ServicePlanningCase locale="en"/></SiteShell>; }

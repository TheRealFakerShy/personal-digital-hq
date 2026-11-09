import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { ProjectLoomCase } from "@/components/work/project-loom-case";
export const metadata: Metadata = { title: "Project Loom — Tasks, Dependencies and the Path to Delivery", description: "Build an editable task network, inspect critical paths and float, compare duration changes, and export complete project JSON, CSV and notes.", alternates: { canonical: "/work/project-loom", languages: { en: "/work/project-loom", "zh-CN": "/zh/work/project-loom" } } };
export default function Page() { return <SiteShell locale="en" route="work" alternateHref="/zh/work/project-loom"><ProjectLoomCase locale="en"/></SiteShell>; }

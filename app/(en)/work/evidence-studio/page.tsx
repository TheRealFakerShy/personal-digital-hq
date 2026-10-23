import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { EvidenceCase } from "@/components/work/evidence-case";
export const metadata: Metadata = {title:'What can this evidence support?',description:'A NUS project reflection and interactive evidence-preparation studio: compare questions, identify missing evidence and save a version.',alternates:{canonical:"/work/evidence-studio",languages:{en:"/work/evidence-studio","zh-CN":"/zh/work/evidence-studio"}}};
export default function Page(){return <SiteShell locale="en" route="work" alternateHref="/zh/work/evidence-studio"><EvidenceCase locale="en"/></SiteShell>;}

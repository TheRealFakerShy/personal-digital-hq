import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { PitWall } from "@/components/formula-1/pit-wall";
export const metadata: Metadata = { title: "F1 Pit Wall · Decisions Across Futures", description: "Compare three fictional tyre plans across three conditions, inspect maximum regret and carry a choice into the strategy desk.", alternates: { canonical: "/formula-1/pit-wall", languages: { en: "/formula-1/pit-wall", "zh-CN": "/zh/formula-1/pit-wall" } } };
export default function Page() { return <SiteShell locale="en" route="formula-1" alternateHref="/zh/formula-1/pit-wall"><PitWall locale="en"/></SiteShell>; }

import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { UrbanSystemsCase } from "@/components/work/urban-systems-case";
export const metadata: Metadata = { title: "Cities as Systems", description: "A source-checked notebook on greenways, Citi Bike coursework and Cherry Street branding, with a fictional bike-rebalancing experiment.", alternates: { canonical: "/work/urban-systems", languages: { en: "/work/urban-systems", "zh-CN": "/zh/work/urban-systems" } } };
export default function Page() { return <SiteShell locale="en" route="work" alternateHref="/zh/work/urban-systems"><UrbanSystemsCase locale="en"/></SiteShell>; }

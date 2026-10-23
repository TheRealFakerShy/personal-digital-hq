import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { BrandPlayCase } from "@/components/brand-play/brand-play-case";
export const metadata:Metadata={title:"From grid to bricks.",description:"A personal NUS F1 × LEGO brand study: participation, product portfolio and an interactive first-encounter exercise.",alternates:{canonical:"/work/from-grid-to-bricks",languages:{en:"/work/from-grid-to-bricks","zh-CN":"/zh/work/from-grid-to-bricks"}}};
export default function Page(){return <SiteShell locale="en" route="work" alternateHref="/zh/work/from-grid-to-bricks"><BrandPlayCase locale="en"/></SiteShell>;}

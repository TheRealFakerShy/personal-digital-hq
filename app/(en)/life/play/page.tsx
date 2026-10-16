import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { LayerGame } from "@/components/life/layer-game";
export const metadata: Metadata = {title:"One More Layer",description:"An original eight-layer stacking game about alignment and room for error. Play with keyboard or touch, in timing or planning mode.",alternates:{canonical:"/life/play",languages:{en:"/life/play","zh-CN":"/zh/life/play"}}};
export default function Page(){return <SiteShell locale="en" route="life" alternateHref="/zh/life/play"><LayerGame locale="en"/></SiteShell>;}

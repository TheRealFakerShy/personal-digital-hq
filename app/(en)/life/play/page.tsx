import { SignalGame } from "@/components/life/signal-game";
import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { LayerGame } from "@/components/life/layer-game";
export const metadata: Metadata = {title:"One More Layer & Signal Circuit",description:"Two original browser games: build an eight-layer tower or solve a daily signal circuit. Keyboard and touch, undo and puzzle hints.",alternates:{canonical:"/life/play",languages:{en:"/life/play","zh-CN":"/zh/life/play"}}};
export default function Page(){return <SiteShell locale="en" route="life" alternateHref="/zh/life/play"><nav className="pillar-reading-index" aria-label="Choose a game"><a href="#layer-game-title">One More Layer</a><a href="#signal-game">Signal Circuit</a></nav><LayerGame locale="en"/><SignalGame locale="en"/></SiteShell>;}

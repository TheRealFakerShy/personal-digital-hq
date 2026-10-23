import Link from "next/link";
import { StartInvitation } from "@/components/life/start-invitation";
import { SignalGame } from "@/components/life/signal-game";
import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { LayerGame } from "@/components/life/layer-game";
export const metadata: Metadata = {title:"Original games — Build, solve and start",description:"Build a tower, solve a daily circuit, or open Start Sequence for five rounds at the lights. Original browser games with keyboard and touch controls.",alternates:{canonical:"/life/play",languages:{en:"/life/play","zh-CN":"/zh/life/play"}}};
export default function Page(){return <SiteShell locale="en" route="life" alternateHref="/zh/life/play"><nav className="pillar-reading-index" aria-label="Choose a game"><a href="#layer-game-title">One More Layer</a><a href="#signal-game">Signal Circuit</a><Link href="/life/start-sequence">Start Sequence ↗</Link></nav><LayerGame locale="en"/><SignalGame locale="en"/><StartInvitation locale="en" context="play"/></SiteShell>;}

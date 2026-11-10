import Link from "next/link";
import {GravitySlingEntry} from "@/components/gaming/gravity-sling-case";
import {ClockworkTrailsEntry} from "@/components/gaming/clockwork-trails-case";
import { StartInvitation } from "@/components/life/start-invitation";
import { SignalGame } from "@/components/life/signal-game";
import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { LayerGame } from "@/components/life/layer-game";
export const metadata: Metadata = {title:"Original games — Build, solve and start",description:"Navigate a phase-gate maze, build a tower, solve a daily circuit, or try five starts at the lights. Original browser games with keyboard and touch controls.",alternates:{canonical:"/life/play",languages:{en:"/life/play","zh-CN":"/zh/life/play"}}};
export default function Page(){return <SiteShell locale="en" route="life" alternateHref="/zh/life/play"><nav className="pillar-reading-index" aria-label="Choose a game"><a href="#layer-game-title">One More Layer</a><a href="#signal-game">Signal Circuit</a><Link href="/life/start-sequence">Start Sequence ↗</Link><Link href="/gaming/gravity-sling">Gravity Sling ↗</Link><Link href="/gaming/clockwork-trails">Clockwork Trails ↗</Link></nav><GravitySlingEntry locale="en"/><LayerGame locale="en"/><ClockworkTrailsEntry locale="en"/><SignalGame locale="en"/><StartInvitation locale="en" context="play"/></SiteShell>;}

import Link from "next/link";
import {GravitySlingEntry} from "@/components/gaming/gravity-sling-case";
import {ClockworkTrailsEntry} from "@/components/gaming/clockwork-trails-case";
import { StartInvitation } from "@/components/life/start-invitation";
import { SignalGame } from "@/components/life/signal-game";
import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { LayerGame } from "@/components/life/layer-game";
export const metadata: Metadata = {title:"原创游戏间 — 搭塔、解谜与起步",description:"走一轮时序迷宫，搭一座小塔，解开每日信号回路，或尝试五回合起步。原创网页小游戏，支持键盘与触屏。",alternates:{canonical:"/zh/life/play",languages:{en:"/life/play","zh-CN":"/zh/life/play"}}};
export default function Page(){return <SiteShell locale="zh" route="life" alternateHref="/life/play"><nav className="pillar-reading-index" aria-label="选择小游戏"><a href="#layer-game-title">再搭一层</a><a href="#signal-game">信号回路</a><Link href="/zh/life/start-sequence">起步时刻 ↗</Link><Link href="/zh/gaming/gravity-sling">引力投递 ↗</Link><Link href="/zh/gaming/clockwork-trails">时序迷宫 ↗</Link></nav><GravitySlingEntry locale="zh"/><LayerGame locale="zh"/><ClockworkTrailsEntry locale="zh"/><SignalGame locale="zh"/><StartInvitation locale="zh" context="play"/></SiteShell>;}

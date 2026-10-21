import { SignalGame } from "@/components/life/signal-game";
import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { LayerGame } from "@/components/life/layer-game";
export const metadata: Metadata = {title:"再搭一层与信号回路",description:"两款原创网页小游戏：搭一座八层小塔，或解开每日信号回路。支持键盘、触屏、撤销与解题提示。",alternates:{canonical:"/zh/life/play",languages:{en:"/life/play","zh-CN":"/zh/life/play"}}};
export default function Page(){return <SiteShell locale="zh" route="life" alternateHref="/life/play"><nav className="pillar-reading-index" aria-label="选择小游戏"><a href="#layer-game-title">再搭一层</a><a href="#signal-game">信号回路</a></nav><LayerGame locale="zh"/><SignalGame locale="zh"/></SiteShell>;}

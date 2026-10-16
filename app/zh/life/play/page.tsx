import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { LayerGame } from "@/components/life/layer-game";
export const metadata: Metadata = {title:"再搭一层",description:"八层搭塔挑战：逐层对齐，留住下一步的余量。支持键盘、触屏和慢慢调整模式。",alternates:{canonical:"/zh/life/play",languages:{en:"/life/play","zh-CN":"/zh/life/play"}}};
export default function Page(){return <SiteShell locale="zh" route="life" alternateHref="/life/play"><LayerGame locale="zh"/></SiteShell>;}

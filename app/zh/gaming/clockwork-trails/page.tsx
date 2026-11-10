import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {ClockworkTrailsCase} from "@/components/gaming/clockwork-trails-case";
export const metadata:Metadata={title:"时序迷宫 · 时间，也是地图的一部分",description:"游玩与编辑带节拍门的迷宫，收集标记，比较等待与绕路，逐步预览最短耗时提案，并分享可重新载入的布局。支持键盘与触屏。",alternates:{canonical:"/zh/gaming/clockwork-trails",languages:{en:"/gaming/clockwork-trails","zh-CN":"/zh/gaming/clockwork-trails"}}};
export default function Page(){return <SiteShell locale="zh" route="gaming" alternateHref="/gaming/clockwork-trails"><ClockworkTrailsCase locale="zh"/></SiteShell>;}

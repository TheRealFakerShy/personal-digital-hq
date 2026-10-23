import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { StartSequence } from "@/components/life/start-sequence";
export const metadata: Metadata = { title: "起步时刻 — 原创赛车起步小游戏", description: "五盏灯、随机等待，两种玩法：常规起步与信号判断。支持五回合记录、键盘和触屏操作。", alternates: { canonical: "/zh/life/start-sequence", languages: { en: "/life/start-sequence", "zh-CN": "/zh/life/start-sequence" } } };
export default function Page() { return <SiteShell locale="zh" route="life" alternateHref="/life/start-sequence"><StartSequence locale="zh"/></SiteShell>; }

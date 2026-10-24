import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { RaceExplorer } from "@/components/formula-1/race-explorer";
export const metadata: Metadata = { title:"F1 选站与选圈研究台",description:"按分段用时对照两圈，查看原采样、制动信号和区间覆盖。内含历史数据，也可按需读取 OpenF1。",alternates:{canonical:"/zh/formula-1/telemetry",languages:{en:"/formula-1/telemetry","zh-CN":"/zh/formula-1/telemetry"}} };
export default function Page(){return <SiteShell locale="zh" route="formula-1" alternateHref="/formula-1/telemetry"><RaceExplorer locale="zh"/></SiteShell>;}

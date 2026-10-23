import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { RaceExplorer } from "@/components/formula-1/race-explorer";
export const metadata: Metadata = { title:"F1 选站与选圈研究台",description:"选两圈，对照速度与踏板信号，分析区间均值、状态时长与采样覆盖。内含两站历史数据，也可按需读取 OpenF1。",alternates:{canonical:"/zh/formula-1/telemetry",languages:{en:"/formula-1/telemetry","zh-CN":"/zh/formula-1/telemetry"}} };
export default function Page(){return <SiteShell locale="zh" route="formula-1" alternateHref="/formula-1/telemetry"><RaceExplorer locale="zh"/></SiteShell>;}

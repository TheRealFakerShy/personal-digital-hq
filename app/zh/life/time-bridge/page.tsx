import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {TimeBridgeCase} from "@/components/life/time-bridge-case";
export const metadata:Metadata={title:"跨城时间工作台 — 同一刻，不同的日常",description:"比较两至四座城市的日期、当地时间与可用窗口，检查夏令时与跨午夜会面，分享参数并导出日历文件。",alternates:{canonical:"/zh/life/time-bridge",languages:{en:"/life/time-bridge","zh-CN":"/zh/life/time-bridge"}}};
export default function Page(){return <SiteShell locale="zh" route="life" alternateHref="/life/time-bridge"><TimeBridgeCase locale="zh"/></SiteShell>;}

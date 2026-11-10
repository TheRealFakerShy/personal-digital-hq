import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {ApexCircuitCase} from "@/components/formula-1/apex-circuit-case";
export const metadata:Metadata={title:"弯心竞速 · 原创网页赛车",description:"每人一台设备，分享房间码，2–6 人一起竞速。三条原创赛道、四档 AI 与单人幽灵挑战。",alternates:{canonical:"/zh/formula-1/apex-circuit",languages:{en:"/formula-1/apex-circuit","zh-CN":"/zh/formula-1/apex-circuit"}}};
export default function Page(){return <SiteShell locale="zh" route="formula-1" alternateHref="/formula-1/apex-circuit"><ApexCircuitCase locale="zh"/></SiteShell>;}

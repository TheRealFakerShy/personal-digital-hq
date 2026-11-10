import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {PulseLoomCase} from "@/components/life/pulse-loom-case";
export const metadata:Metadata={title:"节奏织机 — 留一格空白，节奏就变了",description:"编排四轨十六格鼓点，调整轻重音与摇摆，独听单轨、均匀铺开落点，边播放边修改；保存、分享并导出 WAV 和工程 JSON。",alternates:{canonical:"/zh/life/pulse-loom",languages:{en:"/life/pulse-loom","zh-CN":"/zh/life/pulse-loom"}}};
export default function Page(){return <SiteShell locale="zh" route="life" alternateHref="/life/pulse-loom"><PulseLoomCase locale="zh"/></SiteShell>;}

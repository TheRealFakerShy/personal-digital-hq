import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {QueueStudioCase} from "@/components/work/queue-studio-case";
export const metadata:Metadata={title:"排队实验室 — 同样的到达，不同的等待",description:"让同一批订单经过两套服务配置，同步回放队列，比较平均与P95等待、窗口完成量和忙碌率；扫描一到八个工位并导出完整实验。",alternates:{canonical:"/zh/work/queue-studio",languages:{en:"/work/queue-studio","zh-CN":"/zh/work/queue-studio"}}};
export default function Page(){return <SiteShell locale="zh" route="work" alternateHref="/work/queue-studio"><QueueStudioCase locale="zh"/></SiteShell>;}

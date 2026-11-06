import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {ServiceFlowCase} from "@/components/work/service-flow-case";
export const metadata:Metadata={title:"服务流实验室 — 快了一步，整件事快了吗？",description:"追踪请求的排队、交接与返工，回放一个营业日，比较速度、人手、完成数和成本，附参数链接与逐请求导出。",alternates:{canonical:"/zh/work/service-flow",languages:{en:"/work/service-flow","zh-CN":"/zh/work/service-flow"}}};
export default function Page(){return <SiteShell locale="zh" route="work" alternateHref="/work/service-flow"><ServiceFlowCase locale="zh"/></SiteShell>;}

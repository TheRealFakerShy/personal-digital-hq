import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {ServiceFlowCase} from "@/components/work/service-flow-case";
export const metadata:Metadata={title:"Service Flow Lab — A Faster Step, a Faster Service?",description:"Follow requests through queues, handoffs and rework. Replay a day, compare speed, staffing, completions and costs, and export every visit.",alternates:{canonical:"/work/service-flow",languages:{en:"/work/service-flow","zh-CN":"/zh/work/service-flow"}}};
export default function Page(){return <SiteShell locale="en" route="work" alternateHref="/zh/work/service-flow"><ServiceFlowCase locale="en"/></SiteShell>;}

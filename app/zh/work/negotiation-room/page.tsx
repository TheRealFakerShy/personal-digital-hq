import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {RehearsalPage} from "@/components/offer-studio/rehearsal-page";
export const metadata:Metadata={title:"先问清，再报价。｜谈判演练室",description:"三个虚构谈判情境：先问优先级，再提出完整方案，最后对照交流记录、全部条件与复盘。",alternates:{canonical:"/zh/work/negotiation-room",languages:{en:"/work/negotiation-room","zh-CN":"/zh/work/negotiation-room"}}};
export default function Page(){return <SiteShell locale="zh" route="work" alternateHref="/work/negotiation-room"><RehearsalPage locale="zh"/></SiteShell>;}

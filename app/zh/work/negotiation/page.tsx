import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {NegotiationCase} from "@/components/work/negotiation-case";
export const metadata:Metadata={title:'有了底气，为什么还会谈窄？',description:'回看 NUS BMS5413 的卖方小组练习，理解备选方案、固定蛋糕思维与条件组合。',alternates:{canonical:"/zh/work/negotiation",languages:{en:"/work/negotiation","zh-CN":"/zh/work/negotiation"}}};
export default function Page(){return <SiteShell locale="zh" route="work" alternateHref="/work/negotiation"><NegotiationCase locale="zh"/></SiteShell>;}

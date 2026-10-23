import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {NegotiationCase} from "@/components/work/negotiation-case";
export const metadata:Metadata={title:'A strong fallback. A narrower conversation.',description:'Revisit a NUS seller-team exercise, BATNA, fixed-pie thinking and structured packages.',alternates:{canonical:"/work/negotiation",languages:{en:"/work/negotiation","zh-CN":"/zh/work/negotiation"}}};
export default function Page(){return <SiteShell locale="en" route="work" alternateHref="/zh/work/negotiation"><NegotiationCase locale="en"/></SiteShell>;}

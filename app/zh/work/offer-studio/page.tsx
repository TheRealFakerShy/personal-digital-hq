import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {OfferCase} from "@/components/offer-studio/offer-case";
export const metadata:Metadata={title:"把条件，一起放上桌。｜条件组合实验室",description:"从 NUS 课堂谈判与 Bugis 经历出发，亲手组合 45 种示例提案，对照 A/B 两版、偏好与双方接受下限。",alternates:{canonical:"/zh/work/offer-studio",languages:{en:"/work/offer-studio","zh-CN":"/zh/work/offer-studio"}}};
export default function Page(){return <SiteShell locale="zh" route="work" alternateHref="/work/offer-studio"><OfferCase locale="zh"/></SiteShell>;}

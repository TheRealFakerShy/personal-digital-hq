import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {OcbcCase} from "@/components/work/ocbc-case";
export const metadata:Metadata={title:"数字化之后，价值怎样发生？— OCBC 课程案例",description:"回看 NUS OCBC 小组提案：服务、费用、现金与分阶段投入；附两站点试点推演、条件检查和方案对照。",alternates:{canonical:"/zh/work/ocbc",languages:{en:"/work/ocbc","zh-CN":"/zh/work/ocbc"}}};
export default function Page(){return <SiteShell locale="zh" route="work" alternateHref="/work/ocbc"><OcbcCase locale="zh"/></SiteShell>;}

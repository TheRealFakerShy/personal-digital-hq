import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {SustainableEducationCase} from "@/components/work/sustainable-education-case";
export const metadata:Metadata={title:"把学校的设想，放进一个完整的系统",description:"Cornell 可持续教育项目：我的社区方向与跨团队整合经历，以及可交互的系统关系图和变更演练。",alternates:{canonical:"/zh/work/sustainable-education",languages:{en:"/work/sustainable-education","zh-CN":"/zh/work/sustainable-education"}}};
export default function Page(){return <SiteShell locale="zh" route="work" alternateHref="/work/sustainable-education"><SustainableEducationCase locale="zh"/></SiteShell>;}

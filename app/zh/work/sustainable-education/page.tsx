import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {SustainableEducationCase} from "@/components/work/sustainable-education-case";
export const metadata:Metadata={title:"从社区需求出发，设计一所学校",description:"康奈尔大学 CUSD 可持续教育项目：社区组负责人与跨团队协调经历，附互动关系图和变更练习。",alternates:{canonical:"/zh/work/sustainable-education",languages:{en:"/work/sustainable-education","zh-CN":"/zh/work/sustainable-education"}}};
export default function Page(){return <SiteShell locale="zh" route="work" alternateHref="/work/sustainable-education"><SustainableEducationCase locale="zh"/></SiteShell>;}

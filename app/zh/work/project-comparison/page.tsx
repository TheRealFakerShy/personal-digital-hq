import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {ProjectReadingDesk} from "@/components/work/project-reading-desk";
export const metadata:Metadata={title:"把两个项目，放在一起读。",description:"任选九项经历中的两项，对照问题、材料、变更与检查，阅读个人分工，并生成完整对读提纲。",alternates:{canonical:"/zh/work/project-comparison",languages:{en:"/work/project-comparison","zh-CN":"/zh/work/project-comparison"}}};
export default function Page(){return <SiteShell locale="zh" route="work" alternateHref="/work/project-comparison"><ProjectReadingDesk locale="zh"/></SiteShell>;}

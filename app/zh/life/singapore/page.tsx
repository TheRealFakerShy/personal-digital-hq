import { DistrictEntry } from "@/components/district/district-feature";
import { ResilienceChapterLink } from "@/components/resilience/resilience-feature";
import { LearningAtlasEntry } from "@/components/learning-atlas-case";
import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {SingaporeChapter} from "@/components/life/singapore-chapter";
export const metadata:Metadata={title:'在新加坡，慢慢写下这一年。',description:'2026 年的新加坡与 NUS：课堂谈判、Bugis 的真实经历、项目、步行与创作。',alternates:{canonical:"/zh/life/singapore",languages:{en:"/life/singapore","zh-CN":"/zh/life/singapore"}}};
export default function Page(){return <SiteShell locale="zh" route="life" alternateHref="/life/singapore"><SingaporeChapter locale="zh"/><div className="exhibition-directory-entry"><DistrictEntry locale="zh" id="station"/></div><div className="exhibition-directory-entry"><ResilienceChapterLink locale="zh" topic="life"/></div><div className="exhibition-directory-entry"><LearningAtlasEntry locale="zh" /></div></SiteShell>;}

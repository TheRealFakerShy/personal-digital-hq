import { DistrictEntry } from "@/components/district/district-feature";
import { ResilienceChapterLink } from "@/components/resilience/resilience-feature";
import { LearningAtlasEntry } from "@/components/learning-atlas-case";
import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {SingaporeChapter} from "@/components/life/singapore-chapter";
export const metadata:Metadata={title:'Singapore, in several chapters.',description:'Singapore and NUS in 2026: negotiation, projects, everyday observations and creative work.',alternates:{canonical:"/life/singapore",languages:{en:"/life/singapore","zh-CN":"/zh/life/singapore"}}};
export default function Page(){return <SiteShell locale="en" route="life" alternateHref="/zh/life/singapore"><SingaporeChapter locale="en"/><div className="exhibition-directory-entry"><DistrictEntry locale="en" id="station"/></div><div className="exhibition-directory-entry"><ResilienceChapterLink locale="en" topic="life"/></div><div className="exhibition-directory-entry"><LearningAtlasEntry locale="en" /></div></SiteShell>;}

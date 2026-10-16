import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {SustainableEducationCase} from "@/components/work/sustainable-education-case";
export const metadata:Metadata={title:"Designing a School as a System",description:"My Cornell sustainable-education experience: community needs, building and sustainability integration, project planning and an interactive system map.",alternates:{canonical:"/work/sustainable-education",languages:{en:"/work/sustainable-education","zh-CN":"/zh/work/sustainable-education"}}};
export default function Page(){return <SiteShell locale="en" route="work" alternateHref="/zh/work/sustainable-education"><SustainableEducationCase locale="en"/></SiteShell>;}

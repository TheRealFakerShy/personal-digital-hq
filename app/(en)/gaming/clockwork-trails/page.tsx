import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {ClockworkTrailsCase} from "@/components/gaming/clockwork-trails-case";
export const metadata:Metadata={title:"Clockwork Trails · Time Is Part of the Map",description:"Play and design a phase-gate maze. Collect marks, compare waiting and detours, inspect minimum-time routes and share reloadable layouts with keyboard and touch controls.",alternates:{canonical:"/gaming/clockwork-trails",languages:{en:"/gaming/clockwork-trails","zh-CN":"/zh/gaming/clockwork-trails"}}};
export default function Page(){return <SiteShell locale="en" route="gaming" alternateHref="/zh/gaming/clockwork-trails"><ClockworkTrailsCase locale="en"/></SiteShell>;}

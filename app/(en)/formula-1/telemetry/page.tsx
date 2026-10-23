import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { RaceExplorer } from "@/components/formula-1/race-explorer";
export const metadata: Metadata = { title:"Race & Lap Explorer",description:"Compare F1 laps and analyse interval speed, pedal signals and sample coverage. Included races and on-demand OpenF1 history.",alternates:{canonical:"/formula-1/telemetry",languages:{en:"/formula-1/telemetry","zh-CN":"/zh/formula-1/telemetry"}} };
export default function Page(){return <SiteShell locale="en" route="formula-1" alternateHref="/zh/formula-1/telemetry"><RaceExplorer locale="en"/></SiteShell>;}

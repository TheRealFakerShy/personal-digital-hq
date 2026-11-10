import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {GravitySlingCase} from "@/components/gaming/gravity-sling-case";
export const metadata:Metadata={title:"Gravity Sling — Send it around the bend",description:"Launch a probe through three beacons in three original gravity fields. Preview and compare trajectories, review flights, keep personal bests and share launch settings.",alternates:{canonical:"/gaming/gravity-sling",languages:{en:"/gaming/gravity-sling","zh-CN":"/zh/gaming/gravity-sling"}}};
export default function Page(){return <SiteShell locale="en" route="gaming" alternateHref="/zh/gaming/gravity-sling"><GravitySlingCase locale="en"/></SiteShell>;}

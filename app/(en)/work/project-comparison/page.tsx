import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {ProjectReadingDesk} from "@/components/work/project-reading-desk";
export const metadata:Metadata={title:"Two projects. A closer reading.",description:"Choose two of nine projects, compare questions, evidence, changes and checks, and export a complete reading guide with source routes.",alternates:{canonical:"/work/project-comparison",languages:{en:"/work/project-comparison","zh-CN":"/zh/work/project-comparison"}}};
export default function Page(){return <SiteShell locale="en" route="work" alternateHref="/zh/work/project-comparison"><ProjectReadingDesk locale="en"/></SiteShell>;}

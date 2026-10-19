import type {Metadata} from "next";
import {DecisionTheatre} from "@/components/work/decision-theatre";
import {SiteShell} from "@/components/site-shell";
export const metadata:Metadata={title:"Kopi Decision Theatre · Your Turn to Make the Call",description:"Choose a focus, inspect three synthetic outlet samples and review your next step against the original Kopi submission.",alternates:{canonical:"/work/decision-theatre",languages:{en:"/work/decision-theatre","zh-CN":"/zh/work/decision-theatre"}}};
export default function Page(){return <SiteShell locale="en" route="work" alternateHref="/zh/work/decision-theatre"><DecisionTheatre locale="en"/></SiteShell>;}

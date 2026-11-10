import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {ApexCircuitCase} from "@/components/formula-1/apex-circuit-case";
export const metadata:Metadata={title:"Apex Circuit · Original Browser Racing",description:"Race three original circuits with throttle, braking and energy boost. Four AI levels, shared-keyboard racing, local ghosts and a manual peer connection experiment.",alternates:{canonical:"/formula-1/apex-circuit",languages:{en:"/formula-1/apex-circuit","zh-CN":"/zh/formula-1/apex-circuit"}}};
export default function Page(){return <SiteShell locale="en" route="formula-1" alternateHref="/zh/formula-1/apex-circuit"><ApexCircuitCase locale="en"/></SiteShell>;}

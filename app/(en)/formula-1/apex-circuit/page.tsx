import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {ApexCircuitCase} from "@/components/formula-1/apex-circuit-case";
export const metadata:Metadata={title:"Apex Circuit · Original Browser Racing",description:"Race with friends on separate devices. Share a room code, ready up and compete across three original circuits, with solo AI and ghost challenges.",alternates:{canonical:"/formula-1/apex-circuit",languages:{en:"/formula-1/apex-circuit","zh-CN":"/zh/formula-1/apex-circuit"}}};
export default function Page(){return <SiteShell locale="en" route="formula-1" alternateHref="/zh/formula-1/apex-circuit"><ApexCircuitCase locale="en"/></SiteShell>;}

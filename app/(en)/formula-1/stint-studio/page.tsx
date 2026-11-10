import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {StintStudioCase} from "@/components/formula-1/stint-studio-case";
export const metadata:Metadata={title:"Stint Studio · Two Plans, Every Lap",description:"Compare two tyre and pit-stop plans lap by lap. Replay their shared-clock progress, inspect tyre age and time loss, scan stop laps and keep editable scenarios.",alternates:{canonical:"/formula-1/stint-studio",languages:{en:"/formula-1/stint-studio","zh-CN":"/zh/formula-1/stint-studio"}}};
export default function Page(){return <SiteShell locale="en" route="formula-1" alternateHref="/zh/formula-1/stint-studio"><StintStudioCase locale="en"/></SiteShell>;}

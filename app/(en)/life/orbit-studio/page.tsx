import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {OrbitStudioCase} from "@/components/life/orbit-studio-case";
export const metadata:Metadata={title:"Orbit Studio · A Little Motion, a Line to Keep",description:"Create generative drawings with two rotating vectors. Inspect closure and reach, replay the pen, compare designs and export SVG, PNG and editable settings.",alternates:{canonical:"/life/orbit-studio",languages:{en:"/life/orbit-studio","zh-CN":"/zh/life/orbit-studio"}}};
export default function Page(){return <SiteShell locale="en" route="life" alternateHref="/zh/life/orbit-studio"><OrbitStudioCase locale="en"/></SiteShell>;}

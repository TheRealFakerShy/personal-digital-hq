import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {LightStudioCase} from "@/components/life/light-studio-case";
export const metadata:Metadata={title:"Light Studio — Give light a turn",description:"Draw three-colour light paths with glass, a prism and mirrors. Drag to aim, inspect each ray and export SVG, PNG or an editable project.",alternates:{canonical:"/life/light-studio",languages:{en:"/life/light-studio","zh-CN":"/zh/life/light-studio"}}};
export default function Page(){return <SiteShell locale="en" route="life" alternateHref="/zh/life/light-studio"><LightStudioCase locale="en"/></SiteShell>;}

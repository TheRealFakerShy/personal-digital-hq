import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {GearLab} from "@/components/gaming/gear-lab";
export const metadata:Metadata={title:"Prism XIV · CN gear workbench",description:"Plan Chinese-server FFXIV gear in the browser. Compare synced stats, search candidate sets, and save or share portable projects.",alternates:{canonical:"/gaming/gear-lab",languages:{en:"/gaming/gear-lab","zh-CN":"/zh/gaming/gear-lab"}}};
export default function Page(){return <SiteShell locale="en" route="gaming" alternateHref="/zh/gaming/gear-lab"><GearLab locale="en"/></SiteShell>;}

import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {PulseLoomCase} from "@/components/life/pulse-loom-case";
export const metadata:Metadata={title:"Pulse Loom — Leave a space. Change the groove.",description:"Make a four-track drum loop with accents, swing, solo tracks and hit spreading. Edit while listening, save patterns, share arrangements and export WAV and JSON.",alternates:{canonical:"/life/pulse-loom",languages:{en:"/life/pulse-loom","zh-CN":"/zh/life/pulse-loom"}}};
export default function Page(){return <SiteShell locale="en" route="life" alternateHref="/zh/life/pulse-loom"><PulseLoomCase locale="en"/></SiteShell>;}

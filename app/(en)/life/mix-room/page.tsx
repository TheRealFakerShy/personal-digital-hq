import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {MixRoomCase} from "@/components/life/mix-room-case";
export const metadata:Metadata={title:"Mix Room — Let the beat meet the chords",description:"Arrange four bars of synchronised drums and chords. Edit both parts, shape their stereo balance, and export the mix, aligned stems and complete project.",alternates:{canonical:"/life/mix-room",languages:{en:"/life/mix-room","zh-CN":"/zh/life/mix-room"}}};
export default function Page(){return <SiteShell locale="en" route="life" alternateHref="/zh/life/mix-room"><MixRoomCase locale="en"/></SiteShell>;}

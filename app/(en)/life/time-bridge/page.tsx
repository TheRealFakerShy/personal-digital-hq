import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {TimeBridgeCase} from "@/components/life/time-bridge-case";
export const metadata:Metadata={title:"Cross-City Time Workspace — One Instant, Several Local Lives",description:"Compare dates, local clocks and availability in two to four cities, inspect daylight-saving and overnight intervals, share settings and export a calendar event.",alternates:{canonical:"/life/time-bridge",languages:{en:"/life/time-bridge","zh-CN":"/zh/life/time-bridge"}}};
export default function Page(){return <SiteShell locale="en" route="life" alternateHref="/zh/life/time-bridge"><TimeBridgeCase locale="en"/></SiteShell>;}

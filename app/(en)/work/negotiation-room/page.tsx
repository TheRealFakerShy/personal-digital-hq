import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {RehearsalPage} from "@/components/offer-studio/rehearsal-page";
export const metadata:Metadata={title:"Ask first. Then offer. | Negotiation Rehearsal",description:"Three fictional negotiation scenarios: ask about priorities, propose complete packages and inspect the full conditions in a session review.",alternates:{canonical:"/work/negotiation-room",languages:{en:"/work/negotiation-room","zh-CN":"/zh/work/negotiation-room"}}};
export default function Page(){return <SiteShell locale="en" route="work" alternateHref="/zh/work/negotiation-room"><RehearsalPage locale="en"/></SiteShell>;}

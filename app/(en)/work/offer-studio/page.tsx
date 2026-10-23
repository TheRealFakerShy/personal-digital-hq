import type {Metadata} from "next";
import {SiteShell} from "@/components/site-shell";
import {OfferCase} from "@/components/offer-studio/offer-case";
export const metadata:Metadata={title:"More than a price. | Offer Studio",description:"From a NUS negotiation reflection and Bugis story to an interactive offer studio: compare 45 fictional packages, priorities and acceptance floors.",alternates:{canonical:"/work/offer-studio",languages:{en:"/work/offer-studio","zh-CN":"/zh/work/offer-studio"}}};
export default function Page(){return <SiteShell locale="en" route="work" alternateHref="/zh/work/offer-studio"><OfferCase locale="en"/></SiteShell>;}

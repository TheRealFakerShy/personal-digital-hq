import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { TourPage } from "@/components/route-weaver/tour-page";
import { routeDescription, routePath, routeTitle } from "@/lib/route-weaver";
export const metadata: Metadata = { title: routeTitle.en, description: routeDescription.en, alternates: { canonical: "" + routePath, languages: { en: routePath, "zh-CN": "/zh" + routePath } }, openGraph: { title: routeTitle.en, description: routeDescription.en, url: "" + routePath, images: [{ url: "/images/og/route-weaver-en.png", width: 1200, height: 630, alt: routeTitle.en }] }, twitter: { card: "summary_large_image", title: routeTitle.en, description: routeDescription.en, images: ["/images/og/route-weaver-en.png"] } };
export default function Page() { return <SiteShell locale="en" alternateHref={"/zh" + routePath}><TourPage locale="en"/></SiteShell>; }

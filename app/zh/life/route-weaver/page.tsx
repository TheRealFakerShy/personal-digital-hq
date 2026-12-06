import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { TourPage } from "@/components/route-weaver/tour-page";
import { routeDescription, routePath, routeTitle } from "@/lib/route-weaver";
export const metadata: Metadata = { title: routeTitle.zh, description: routeDescription.zh, alternates: { canonical: "/zh" + routePath, languages: { en: routePath, "zh-CN": "/zh" + routePath } }, openGraph: { title: routeTitle.zh, description: routeDescription.zh, url: "/zh" + routePath, images: [{ url: "/images/og/route-weaver-zh.png", width: 1200, height: 630, alt: routeTitle.zh }] }, twitter: { card: "summary_large_image", title: routeTitle.zh, description: routeDescription.zh, images: ["/images/og/route-weaver-zh.png"] } };
export default function Page() { return <SiteShell locale="zh" alternateHref={"" + routePath}><TourPage locale="zh"/></SiteShell>; }

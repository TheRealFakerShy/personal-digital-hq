import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { LinkagePage } from "@/components/linkage-atelier/linkage-page";
import { linkageDescription, linkagePath, linkageTitle } from "@/lib/linkage-atelier";
export const metadata: Metadata = { title: linkageTitle.zh, description: linkageDescription.zh, alternates: { canonical: "/zh" + linkagePath, languages: { en: linkagePath, "zh-CN": "/zh" + linkagePath } }, openGraph: { title: linkageTitle.zh, description: linkageDescription.zh, url: "/zh" + linkagePath, images: [{ url: "/images/og/linkage-atelier-zh.png", width: 1200, height: 630, alt: "连杆画坊：保持杆长，留下描点轨迹" }] }, twitter: { card: "summary_large_image", title: linkageTitle.zh, description: linkageDescription.zh, images: ["/images/og/linkage-atelier-zh.png"] } };
export default function Page() { return <SiteShell locale="zh" alternateHref={linkagePath}><LinkagePage locale="zh"/></SiteShell>; }

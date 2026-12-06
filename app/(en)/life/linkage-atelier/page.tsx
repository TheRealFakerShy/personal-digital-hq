import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { LinkagePage } from "@/components/linkage-atelier/linkage-page";
import { linkageDescription, linkagePath, linkageTitle } from "@/lib/linkage-atelier";
export const metadata: Metadata = { title: linkageTitle.en, description: linkageDescription.en, alternates: { canonical: linkagePath, languages: { en: linkagePath, "zh-CN": "/zh" + linkagePath } }, openGraph: { title: linkageTitle.en, description: linkageDescription.en, url: linkagePath, images: [{ url: "/images/og/linkage-atelier-en.png", width: 1200, height: 630, alt: "Linkage Atelier — a mechanism and its coupler curve" }] }, twitter: { card: "summary_large_image", title: linkageTitle.en, description: linkageDescription.en, images: ["/images/og/linkage-atelier-en.png"] } };
export default function Page() { return <SiteShell locale="en" alternateHref={"/zh" + linkagePath}><LinkagePage locale="en"/></SiteShell>; }

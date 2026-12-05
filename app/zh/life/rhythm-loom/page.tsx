import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { RhythmPage } from "@/components/rhythm-loom/rhythm-page";
import { rhythmDescription, rhythmPath, rhythmTitle } from "@/lib/rhythm-loom";
export const metadata: Metadata = { title: rhythmTitle.zh, description: rhythmDescription.zh, alternates: { canonical: "/zh" + rhythmPath, languages: { en: rhythmPath, "zh-CN": "/zh" + rhythmPath } }, openGraph: { title: rhythmTitle.zh, description: rhythmDescription.zh, url: "/zh" + rhythmPath, images: [{ url: "/images/og/rhythm-loom-zh.png", width: 1200, height: 630, alt: "节奏织机：三条独立的循环" }] }, twitter: { card: "summary_large_image", title: rhythmTitle.zh, description: rhythmDescription.zh, images: ["/images/og/rhythm-loom-zh.png"] } };
export default function Page() { return <SiteShell locale="zh" alternateHref={rhythmPath}><RhythmPage locale="zh"/></SiteShell>; }

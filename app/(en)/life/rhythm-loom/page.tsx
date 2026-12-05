import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { RhythmPage } from "@/components/rhythm-loom/rhythm-page";
import { rhythmDescription, rhythmPath, rhythmTitle } from "@/lib/rhythm-loom";
export const metadata: Metadata = { title: rhythmTitle.en, description: rhythmDescription.en, alternates: { canonical: rhythmPath, languages: { en: rhythmPath, "zh-CN": "/zh" + rhythmPath } }, openGraph: { title: rhythmTitle.en, description: rhythmDescription.en, url: rhythmPath, images: [{ url: "/images/og/rhythm-loom-en.png", width: 1200, height: 630, alt: "Rhythm Loom — three independent loops" }] }, twitter: { card: "summary_large_image", title: rhythmTitle.en, description: rhythmDescription.en, images: ["/images/og/rhythm-loom-en.png"] } };
export default function Page() { return <SiteShell locale="en" alternateHref={"/zh" + rhythmPath}><RhythmPage locale="en"/></SiteShell>; }

import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { CellPage } from "@/components/cell-studio/cell-page";
import { cellDescription, cellPath, cellTitle } from "@/lib/cell-studio";
export const metadata: Metadata = { title: cellTitle.en, description: cellDescription.en, alternates: { canonical: "" + cellPath, languages: { en: cellPath, "zh-CN": "/zh" + cellPath } }, openGraph: { title: cellTitle.en, description: cellDescription.en, url: "" + cellPath, images: [{ url: "/images/og/cell-studio-en.png", width: 1200, height: 630, alt: cellTitle.en }] }, twitter: { card: "summary_large_image", title: cellTitle.en, description: cellDescription.en, images: ["/images/og/cell-studio-en.png"] } };
export default function Page() { return <SiteShell locale="en" alternateHref={"/zh" + cellPath}><CellPage locale="en"/></SiteShell>; }

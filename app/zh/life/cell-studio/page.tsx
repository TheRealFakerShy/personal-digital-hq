import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { CellPage } from "@/components/cell-studio/cell-page";
import { cellDescription, cellPath, cellTitle } from "@/lib/cell-studio";
export const metadata: Metadata = { title: cellTitle.zh, description: cellDescription.zh, alternates: { canonical: "/zh" + cellPath, languages: { en: cellPath, "zh-CN": "/zh" + cellPath } }, openGraph: { title: cellTitle.zh, description: cellDescription.zh, url: "/zh" + cellPath, images: [{ url: "/images/og/cell-studio-zh.png", width: 1200, height: 630, alt: cellTitle.zh }] }, twitter: { card: "summary_large_image", title: cellTitle.zh, description: cellDescription.zh, images: ["/images/og/cell-studio-zh.png"] } };
export default function Page() { return <SiteShell locale="zh" alternateHref={"" + cellPath}><CellPage locale="zh"/></SiteShell>; }

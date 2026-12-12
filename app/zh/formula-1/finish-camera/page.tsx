import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { FinishPage } from "@/components/finish-camera/finish-page";
import { finishDescription, finishPath, finishTitle } from "@/lib/finish-camera";
export const metadata: Metadata = { title: finishTitle.zh, description: finishDescription.zh, alternates: { canonical: "/zh" + finishPath, languages: { en: finishPath, "zh-CN": "/zh" + finishPath } }, openGraph: { title: finishTitle.zh, description: finishDescription.zh, url: "/zh" + finishPath, images: [{ url: "/images/og/finish-camera-zh.png", width: 1200, height: 630, alt: finishTitle.zh }] }, twitter: { card: "summary_large_image", title: finishTitle.zh, description: finishDescription.zh, images: ["/images/og/finish-camera-zh.png"] } };
export default function Page() { return <SiteShell locale="zh" alternateHref={"" + finishPath}><FinishPage locale="zh"/></SiteShell>; }

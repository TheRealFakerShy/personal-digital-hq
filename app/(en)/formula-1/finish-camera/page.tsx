import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { FinishPage } from "@/components/finish-camera/finish-page";
import { finishDescription, finishPath, finishTitle } from "@/lib/finish-camera";
export const metadata: Metadata = { title: finishTitle.en, description: finishDescription.en, alternates: { canonical: "" + finishPath, languages: { en: finishPath, "zh-CN": "/zh" + finishPath } }, openGraph: { title: finishTitle.en, description: finishDescription.en, url: "" + finishPath, images: [{ url: "/images/og/finish-camera-en.png", width: 1200, height: 630, alt: finishTitle.en }] }, twitter: { card: "summary_large_image", title: finishTitle.en, description: finishDescription.en, images: ["/images/og/finish-camera-en.png"] } };
export default function Page() { return <SiteShell locale="en" alternateHref={"/zh" + finishPath}><FinishPage locale="en"/></SiteShell>; }

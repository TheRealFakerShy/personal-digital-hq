import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { WavePage } from "@/components/wave-observatory/wave-page";
import { waveDescription, wavePath, waveTitle } from "@/lib/wave-observatory";
export const metadata: Metadata = {
  title: waveTitle.zh, description: waveDescription.zh,
  alternates: { canonical: "/zh" + wavePath, languages: { en: wavePath, "zh-CN": "/zh" + wavePath } },
  openGraph: { title: waveTitle.zh, description: waveDescription.zh, url: "/zh" + wavePath, locale: "zh_CN", images: [{ url: "/images/og/wave-observatory-zh.png", width: 1200, height: 630, alt: "波场观察室：两个波源，同一个场" }] },
  twitter: { card: "summary_large_image", title: waveTitle.zh, description: waveDescription.zh, images: ["/images/og/wave-observatory-zh.png"] },
};
export default function Page() { return <SiteShell locale="zh" alternateHref={wavePath}><WavePage locale="zh"/></SiteShell>; }

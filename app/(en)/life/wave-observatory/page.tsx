import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { WavePage } from "@/components/wave-observatory/wave-page";
import { waveDescription, wavePath, waveTitle } from "@/lib/wave-observatory";
export const metadata: Metadata = {
  title: waveTitle.en, description: waveDescription.en,
  alternates: { canonical: wavePath, languages: { en: wavePath, "zh-CN": "/zh" + wavePath } },
  openGraph: { title: waveTitle.en, description: waveDescription.en, url: wavePath, images: [{ url: "/images/og/wave-observatory-en.png", width: 1200, height: 630, alt: "Wave Observatory — two sources and one field" }] },
  twitter: { card: "summary_large_image", title: waveTitle.en, description: waveDescription.en, images: ["/images/og/wave-observatory-en.png"] },
};
export default function Page() { return <SiteShell locale="en" alternateHref={"/zh" + wavePath}><WavePage locale="en"/></SiteShell>; }

import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { EchoPage } from "@/components/echo-atlas/echo-page";
import { echoDescription, echoPath, echoTitle } from "@/lib/echo-atlas";
export const metadata: Metadata = {
  title: echoTitle.en, description: echoDescription.en,
  alternates: { canonical: echoPath, languages: { en: echoPath, "zh-CN": "/zh" + echoPath } },
  openGraph: { title: echoTitle.en, description: echoDescription.en, url: echoPath, images: [{ url: "/images/og/echo-atlas-en.png", width: 1200, height: 630, alt: "Echo Atlas — an original sonar exploration game" }] },
  twitter: { card: "summary_large_image", title: echoTitle.en, description: echoDescription.en, images: ["/images/og/echo-atlas-en.png"] },
};
export default function Page() { return <SiteShell locale="en" alternateHref={"/zh" + echoPath}><EchoPage locale="en"/></SiteShell>; }

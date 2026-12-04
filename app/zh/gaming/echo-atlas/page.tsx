import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { EchoPage } from "@/components/echo-atlas/echo-page";
import { echoDescription, echoPath, echoTitle } from "@/lib/echo-atlas";
export const metadata: Metadata = {
  title: echoTitle.zh, description: echoDescription.zh,
  alternates: { canonical: "/zh" + echoPath, languages: { en: echoPath, "zh-CN": "/zh" + echoPath } },
  openGraph: { title: echoTitle.zh, description: echoDescription.zh, url: "/zh" + echoPath, locale: "zh_CN", images: [{ url: "/images/og/echo-atlas-zh.png", width: 1200, height: 630, alt: "回声航图：原创声呐探索与航线规划游戏" }] },
  twitter: { card: "summary_large_image", title: echoTitle.zh, description: echoDescription.zh, images: ["/images/og/echo-atlas-zh.png"] },
};
export default function Page() { return <SiteShell locale="zh" alternateHref={echoPath}><EchoPage locale="zh"/></SiteShell>; }

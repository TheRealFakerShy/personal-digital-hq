import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { GardenPage } from "@/components/signal-garden/garden-page";
import { gardenDescription, gardenPath, gardenTitle } from "@/lib/signal-garden";

export const metadata: Metadata = {
  title: gardenTitle.zh, description: gardenDescription.zh,
  openGraph: { title: gardenTitle.zh, description: gardenDescription.zh, url: "/zh" + gardenPath, locale: "zh_CN", images: [{ url: "/images/og/signal-garden-zh.png", width: 1200, height: 630, alt: "信号花园：由发光格点组成的脉冲星图案" }] },
  twitter: { card: "summary_large_image", title: gardenTitle.zh, description: gardenDescription.zh, images: ["/images/og/signal-garden-zh.png"] },
  alternates: { canonical: "/zh" + gardenPath, languages: { en: gardenPath, "zh-CN": "/zh" + gardenPath } },
};
export default function Page() {
  return <SiteShell locale="zh" alternateHref={gardenPath}><GardenPage locale="zh"/></SiteShell>;
}

import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { GardenPage } from "@/components/signal-garden/garden-page";
import { gardenDescription, gardenPath, gardenTitle } from "@/lib/signal-garden";

export const metadata: Metadata = {
  title: gardenTitle.en, description: gardenDescription.en,
  openGraph: { title: gardenTitle.en, description: gardenDescription.en, url: gardenPath, images: [{ url: "/images/og/signal-garden-en.png", width: 1200, height: 630, alt: "Signal Garden — a luminous cellular pattern" }] },
  twitter: { card: "summary_large_image", title: gardenTitle.en, description: gardenDescription.en, images: ["/images/og/signal-garden-en.png"] },
  alternates: { canonical: gardenPath, languages: { en: gardenPath, "zh-CN": "/zh" + gardenPath } },
};
export default function Page() {
  return <SiteShell locale="en" alternateHref={"/zh" + gardenPath}><GardenPage locale="en"/></SiteShell>;
}

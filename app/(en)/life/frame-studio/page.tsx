import type { Metadata } from "next";
import { FrameStudioPage } from "@/components/frame-studio/frame-studio-page";
import { SiteShell } from "@/components/site-shell";
import { frameDeck, framePath, frameScenes, frameTitle } from "@/lib/frame-studio";

export const metadata: Metadata = {
  title: frameTitle.en,
  description: frameDeck.en,
  alternates: { canonical: framePath, languages: { en: framePath, "zh-CN": "/zh" + framePath } },
  openGraph: { images: [{ url: frameScenes.crossing.image, width: 1440, height: 960 }] },
};

export default function Page() {
  return <SiteShell locale="en" route="life" alternateHref={"/zh" + framePath}><FrameStudioPage locale="en" /></SiteShell>;
}

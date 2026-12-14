import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { ReelPage } from "@/components/reel/page";
import { reelPath, reelTitle, reelDescription } from "@/lib/reel";

const title = reelTitle.zh, description = reelDescription.zh;
const url = "/zh" + reelPath;
const image = "/images/reel/0.webp";
export const metadata: Metadata = {
  title, description,
  alternates: { canonical: url, languages: { en: reelPath, "zh-CN": "/zh" + reelPath } },
  openGraph: { title, description, url, images: [{ url: image, width: 1200, height: 673, alt: title }] },
  twitter: { card: "summary_large_image", title, description, images: [image] }
};

export default function Page() {
  return <SiteShell route="work" locale="zh" alternateHref={"" + reelPath}><ReelPage locale="zh"/></SiteShell>;
}

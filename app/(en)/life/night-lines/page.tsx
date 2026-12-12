import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { NightPage } from "@/components/night-lines/page";
import { nightPath, nightTitle, nightDescription } from "@/lib/night-lines";

const title = nightTitle.en, description = nightDescription.en;
const url = "" + nightPath;
const image = "/images/night-lines/3.webp";
export const metadata: Metadata = {
  title, description,
  alternates: { canonical: url, languages: { en: nightPath, "zh-CN": "/zh" + nightPath } },
  openGraph: { title, description, url, images: [{ url: image, width: 1440, height: 660, alt: title }] },
  twitter: { card: "summary_large_image", title, description, images: [image] }
};

export default function Page() {
  return <SiteShell locale="en" alternateHref={"/zh" + nightPath}><NightPage locale="en"/></SiteShell>;
}

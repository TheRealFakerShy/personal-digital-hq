import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { TidePage } from "@/components/tideglass/page";
import { tidePath, tideTitle, tideDescription } from "@/lib/tideglass";

const title = tideTitle.zh, description = tideDescription.zh;
const url = "/zh" + tidePath;
const image = "/images/tideglass/0.webp";
export const metadata: Metadata = {
  title, description,
  alternates: { canonical: url, languages: { en: tidePath, "zh-CN": "/zh" + tidePath } },
  openGraph: { title, description, url, images: [{ url: image, width: 1200, height: 630, alt: title }] },
  twitter: { card: "summary_large_image", title, description, images: [image] }
};

export default function Page() {
  return <SiteShell route="gaming" locale="zh" alternateHref={"" + tidePath}><TidePage locale="zh"/></SiteShell>;
}

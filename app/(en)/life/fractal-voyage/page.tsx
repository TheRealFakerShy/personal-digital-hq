import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { FractalPage } from "@/components/fractal-voyage/fractal-page";
import { fractalDescription, fractalPath, fractalTitle } from "@/lib/fractal-voyage";
export const metadata: Metadata = {
  title: fractalTitle.en, description: fractalDescription.en,
  alternates: { canonical: fractalPath, languages: { en: fractalPath, "zh-CN": "/zh" + fractalPath } },
  openGraph: { title: fractalTitle.en, description: fractalDescription.en, url: fractalPath, images: [{ url: "/images/og/fractal-voyage-en.png", width: 1200, height: 630, alt: "Fractal Voyage — a computed Julia portrait" }] },
  twitter: { card: "summary_large_image", title: fractalTitle.en, description: fractalDescription.en, images: ["/images/og/fractal-voyage-en.png"] },
};
export default function Page() { return <SiteShell locale="en" alternateHref={"/zh" + fractalPath}><FractalPage locale="en"/></SiteShell>; }

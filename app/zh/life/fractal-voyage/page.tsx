import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { FractalPage } from "@/components/fractal-voyage/fractal-page";
import { fractalDescription, fractalPath, fractalTitle } from "@/lib/fractal-voyage";
export const metadata: Metadata = {
  title: fractalTitle.zh, description: fractalDescription.zh,
  alternates: { canonical: "/zh" + fractalPath, languages: { en: fractalPath, "zh-CN": "/zh" + fractalPath } },
  openGraph: { title: fractalTitle.zh, description: fractalDescription.zh, url: "/zh" + fractalPath, locale: "zh_CN", images: [{ url: "/images/og/fractal-voyage-zh.png", width: 1200, height: 630, alt: "分形远航：由实际迭代生成的 Julia 图像" }] },
  twitter: { card: "summary_large_image", title: fractalTitle.zh, description: fractalDescription.zh, images: ["/images/og/fractal-voyage-zh.png"] },
};
export default function Page() { return <SiteShell locale="zh" alternateHref={fractalPath}><FractalPage locale="zh"/></SiteShell>; }

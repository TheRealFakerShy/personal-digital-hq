import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { FoundryPage } from "@/components/form-foundry/foundry-page";
import { foundryDescription, foundryPath, foundryTitle } from "@/lib/form-foundry";
export const metadata: Metadata = {
  title: foundryTitle.zh, description: foundryDescription.zh,
  alternates: { canonical: "/zh" + foundryPath, languages: { en: foundryPath, "zh-CN": "/zh" + foundryPath } },
  openGraph: { title: foundryTitle.zh, description: foundryDescription.zh, url: "/zh" + foundryPath, locale: "zh_CN", images: [{ url: "/images/og/form-foundry-zh.png", width: 1200, height: 630, alt: "形态铸造室：由参数网格生成的连续圆环" }] },
  twitter: { card: "summary_large_image", title: foundryTitle.zh, description: foundryDescription.zh, images: ["/images/og/form-foundry-zh.png"] },
};
export default function Page() { return <SiteShell locale="zh" alternateHref={foundryPath}><FoundryPage locale="zh"/></SiteShell>; }

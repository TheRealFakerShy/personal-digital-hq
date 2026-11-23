import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { ContourPress } from "@/components/life/contour-press";
import { contourPath } from "@/lib/contour-studies";

export const metadata: Metadata = {
  title: "等高线印刷室",
  description: "塑造六幅原创地形，逐层描线，比较水位变化前后的岸线，并印出自己的地形海报。",
  alternates: { canonical: "/zh" + contourPath, languages: { en: contourPath, "zh-CN": "/zh" + contourPath } },
};

export default function Page() {
  return <SiteShell locale="zh" route="life" alternateHref={contourPath}><ContourPress locale="zh" /></SiteShell>;
}

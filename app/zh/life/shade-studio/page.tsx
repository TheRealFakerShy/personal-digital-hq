import type { Metadata } from "next";
import { ShadeStudioCase } from "@/components/shade-studio-case";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "街区日照台",
  description: "在六座城市比较街区步道的日照与阴影，调整日期、建筑高度和步行路线，并排查看加建前后的日影图。",
  alternates: {
    canonical: "/zh/life/shade-studio",
    languages: { en: "/life/shade-studio", "zh-CN": "/zh/life/shade-studio" },
  },
};

export default function Page() {
  return <SiteShell locale="zh" route="life" alternateHref="/life/shade-studio">
    <ShadeStudioCase locale="zh" />
  </SiteShell>;
}

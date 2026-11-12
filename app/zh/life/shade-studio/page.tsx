import type { Metadata } from "next";
import { ShadeStudioCase } from "@/components/shade-studio-case";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "街区日照台",
  description: "在六座城市对照加建前后的日影图，比较三条步道，寻找满足遮阴或日照目标的出发时段。",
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

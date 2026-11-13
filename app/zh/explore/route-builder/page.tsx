import type { Metadata } from "next";
import { RouteBuilderCase } from "@/components/route-builder-case";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "路线编辑器",
  description: "把项目、赛车游戏、创作工具和生活札记排成一条路线。可载入六条路线，也可编辑并分享自己的版本。",
  alternates: {
    canonical: "/zh/explore/route-builder",
    languages: { en: "/explore/route-builder", "zh-CN": "/zh/explore/route-builder" },
  },
};

export default function Page() {
  return <SiteShell locale="zh" alternateHref="/explore/route-builder">
    <RouteBuilderCase locale="zh" />
  </SiteShell>;
}

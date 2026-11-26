import type { Metadata } from "next";
import { ExplorePage } from "@/components/explore-page";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "探索 · 信号图谱",
  description: "打开李京霖的项目档案、赛车模拟、城市札记、双幕放映室和决策风洞，或在全站目录搜索主题。",
  alternates: { canonical: "/zh/explore", languages: { en: "/explore", "zh-CN": "/zh/explore" } },
};

export default function Page() {
  return <SiteShell locale="zh" alternateHref="/explore"><ExplorePage locale="zh" /></SiteShell>;
}

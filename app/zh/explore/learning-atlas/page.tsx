import type { Metadata } from "next";
import { LearningAtlasCase } from "@/components/learning-atlas-case";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "求学地图",
  description: "从布卢明顿、伊萨卡到新加坡，沿五条线索阅读李京霖的信息学、系统工程与管理学作品。",
  alternates: {
    canonical: "/zh/explore/learning-atlas",
    languages: { en: "/explore/learning-atlas", "zh-CN": "/zh/explore/learning-atlas" },
  },
};

export default function Page() {
  return <SiteShell locale="zh" alternateHref="/explore/learning-atlas">
    <LearningAtlasCase locale="zh" />
  </SiteShell>;
}

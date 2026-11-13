import type { Metadata } from "next";
import { ExperimentDeckCase } from "@/components/experiment-deck-case";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "八个动手挑战",
  description: "八个跨主题挑战，先猜赛车、日照、鱼皇和项目的结果，再动手验证。",
  alternates: {
    canonical: "/zh/explore/experiment-cards",
    languages: { en: "/explore/experiment-cards", "zh-CN": "/zh/explore/experiment-cards" },
  },
};

export default function Page() {
  return <SiteShell locale="zh" alternateHref="/explore/experiment-cards">
    <ExperimentDeckCase locale="zh" />
  </SiteShell>;
}

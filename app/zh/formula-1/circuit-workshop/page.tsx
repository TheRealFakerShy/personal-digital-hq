import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { CircuitWorkshopCase } from "@/components/formula-1/circuit-workshop-case";

export const metadata: Metadata = {
  title: "赛道工坊 — 自己画赛道，自己跑一圈",
  description: "拖动控制点设计赛道，调整发车线和方向，跑计时圈并和参考车比较三段成绩。布局可保存、分享和继续编辑。",
  alternates: {
    canonical: "/zh/formula-1/circuit-workshop",
    languages: { en: "/formula-1/circuit-workshop", "zh-CN": "/zh/formula-1/circuit-workshop" },
  },
};

export default function Page() {
  return <SiteShell locale="zh" route="formula-1" alternateHref="/formula-1/circuit-workshop"><CircuitWorkshopCase locale="zh" /></SiteShell>;
}

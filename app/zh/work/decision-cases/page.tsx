import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { WorkDecisionCases } from "@/components/work/work-decision-cases";
import { decisionCasesPath } from "@/lib/work-decision-cases";

export const metadata: Metadata = {
  title: "项目决策演练",
  description: "处理八个项目决策情境，动手验证销量变化、审批边界、单车调度和预算偏差。",
  alternates: { canonical: "/zh" + decisionCasesPath, languages: { en: decisionCasesPath, "zh-CN": "/zh" + decisionCasesPath } },
};

export default function Page() {
  return <SiteShell locale="zh" route="work" alternateHref={decisionCasesPath}>
    <WorkDecisionCases locale="zh" />
  </SiteShell>;
}

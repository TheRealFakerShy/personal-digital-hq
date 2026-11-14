import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { WorkDecisionCases } from "@/components/work/work-decision-cases";
import { decisionCasesPath } from "@/lib/work-decision-cases";

export const metadata: Metadata = {
  title: "项目决策演练",
  description: "亲自处理八个源于项目的决策情境，逐项复盘选择，再回到原案例。",
  alternates: { canonical: "/zh" + decisionCasesPath, languages: { en: decisionCasesPath, "zh-CN": "/zh" + decisionCasesPath } },
};

export default function Page() {
  return <SiteShell locale="zh" route="work" alternateHref={decisionCasesPath}>
    <WorkDecisionCases locale="zh" />
  </SiteShell>;
}

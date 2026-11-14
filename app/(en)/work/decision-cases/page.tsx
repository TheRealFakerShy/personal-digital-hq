import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { WorkDecisionCases } from "@/components/work/work-decision-cases";
import { decisionCasesPath } from "@/lib/work-decision-cases";

export const metadata: Metadata = {
  title: "Project Decisions",
  description: "Work through eight project decisions and run four interactive experiments on sales, approval rules, bike relocation and budget variance.",
  alternates: { canonical: decisionCasesPath, languages: { en: decisionCasesPath, "zh-CN": "/zh" + decisionCasesPath } },
};

export default function Page() {
  return <SiteShell locale="en" route="work" alternateHref={"/zh" + decisionCasesPath}>
    <WorkDecisionCases locale="en" />
  </SiteShell>;
}

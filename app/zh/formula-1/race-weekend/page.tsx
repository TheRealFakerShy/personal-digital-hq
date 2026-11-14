import type { Metadata } from "next";
import { RaceWeekendCase } from "@/components/formula-1/race-weekend-case";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "比赛周末",
  description: "把排位成绩带入十二圈正赛，赛中推演进站时机，或直接接手五个原创场景的关键圈。",
  alternates: {
    canonical: "/zh/formula-1/race-weekend",
    languages: { en: "/formula-1/race-weekend", "zh-CN": "/zh/formula-1/race-weekend" },
  },
};

export default function Page() {
  return <SiteShell locale="zh" route="formula-1" alternateHref="/formula-1/race-weekend">
    <RaceWeekendCase locale="zh" />
  </SiteShell>;
}

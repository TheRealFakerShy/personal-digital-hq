import type { Metadata } from "next";
import { RaceWeekendCase } from "@/components/formula-1/race-weekend-case";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "比赛周末",
  description: "把排位成绩带入十二圈正赛，选择驾驶节奏和进站换胎，在五个原创场景逐圈对照参考策略。",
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

import type { Metadata } from "next";
import { RaceChampionship } from "@/components/formula-1/race-championship";
import { SiteShell } from "@/components/site-shell";
import { championshipPath } from "@/lib/race-championship";

export const metadata: Metadata = {
  title: "19 号冠军赛",
  description: "三项原创单人杯赛、五条赛道。逐站完成排位和正赛，积累积分，争夺冠军。",
  alternates: { canonical: "/zh" + championshipPath, languages: { en: championshipPath, "zh-CN": "/zh" + championshipPath } },
};

export default function Page() {
  return <SiteShell locale="zh" route="formula-1" alternateHref={championshipPath}><RaceChampionship locale="zh" /></SiteShell>;
}

import type { Metadata } from "next";
import { RaceLive } from "@/components/formula-1/race-live";
import { SiteShell } from "@/components/site-shell";
import { liveRacePath } from "@/lib/race-live";

export const metadata: Metadata = {
  title: "19 号临场指挥",
  description: "在赛况逐圈揭晓的十二圈比赛中决定节奏和换胎，完赛后逐圈对照预案，并分享同一场挑战。",
  alternates: { canonical: "/zh" + liveRacePath, languages: { en: liveRacePath, "zh-CN": "/zh" + liveRacePath } },
};

export default function Page() {
  return <SiteShell locale="zh" route="formula-1" alternateHref={liveRacePath}><RaceLive locale="zh" /></SiteShell>;
}

import type { Metadata } from "next";
import { RaceGarage } from "@/components/formula-1/race-garage";
import { SiteShell } from "@/components/site-shell";
import { garagePath } from "@/lib/race-garage";

export const metadata: Metadata = {
  title: "19 号策略车库",
  description: "模拟 576 套赛车策略，按起步胎、驾驶节奏与停站次数筛选，逐圈比较并回放。",
  alternates: { canonical: "/zh" + garagePath, languages: { en: garagePath, "zh-CN": "/zh" + garagePath } },
};

export default function Page() {
  return <SiteShell locale="zh" route="formula-1" alternateHref={garagePath}><RaceGarage locale="zh" /></SiteShell>;
}

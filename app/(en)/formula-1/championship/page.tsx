import type { Metadata } from "next";
import { RaceChampionship } from "@/components/formula-1/race-championship";
import { SiteShell } from "@/components/site-shell";
import { championshipPath } from "@/lib/race-championship";

export const metadata: Metadata = {
  title: "Car 19 Championship",
  description: "Play three solo cups, qualify and race across five fictional circuits, and carry points from one round to the next.",
  alternates: { canonical: championshipPath, languages: { en: championshipPath, "zh-CN": "/zh" + championshipPath } },
};

export default function Page() {
  return <SiteShell locale="en" route="formula-1" alternateHref={"/zh" + championshipPath}><RaceChampionship locale="en" /></SiteShell>;
}

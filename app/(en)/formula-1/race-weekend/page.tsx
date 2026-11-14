import type { Metadata } from "next";
import { RaceWeekendCase } from "@/components/formula-1/race-weekend-case";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "Race Weekend",
  description: "Carry qualifying into a twelve-lap race. Forecast pit stops and take over mid-race in five fictional scenarios.",
  alternates: {
    canonical: "/formula-1/race-weekend",
    languages: { en: "/formula-1/race-weekend", "zh-CN": "/zh/formula-1/race-weekend" },
  },
};

export default function Page() {
  return <SiteShell locale="en" route="formula-1" alternateHref="/zh/formula-1/race-weekend">
    <RaceWeekendCase locale="en" />
  </SiteShell>;
}

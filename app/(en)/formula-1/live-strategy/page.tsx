import type { Metadata } from "next";
import { RaceLive } from "@/components/formula-1/race-live";
import { SiteShell } from "@/components/site-shell";
import { liveRacePath } from "@/lib/race-live";

export const metadata: Metadata = {
  title: "Car 19 Live Strategy",
  description: "Make twelve live pit-wall calls with hidden weather, review every lap and challenge friends with the same race.",
  alternates: { canonical: liveRacePath, languages: { en: liveRacePath, "zh-CN": "/zh" + liveRacePath } },
};

export default function Page() {
  return <SiteShell locale="en" route="formula-1" alternateHref={"/zh" + liveRacePath}><RaceLive locale="en" /></SiteShell>;
}

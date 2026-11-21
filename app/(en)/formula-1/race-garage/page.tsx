import type { Metadata } from "next";
import { RaceGarage } from "@/components/formula-1/race-garage";
import { SiteShell } from "@/components/site-shell";
import { garagePath } from "@/lib/race-garage";

export const metadata: Metadata = {
  title: "Car 19 Strategy Garage",
  description: "Compare 576 simulated race plans. Filter by tyre, race pace and stop budget, inspect every lap and replay your plan.",
  alternates: { canonical: garagePath, languages: { en: garagePath, "zh-CN": "/zh" + garagePath } },
};

export default function Page() {
  return <SiteShell locale="en" route="formula-1" alternateHref={"/zh" + garagePath}><RaceGarage locale="en" /></SiteShell>;
}

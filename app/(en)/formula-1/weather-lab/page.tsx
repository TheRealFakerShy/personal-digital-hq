import type { Metadata } from "next";
import { RaceWeatherLab } from "@/components/formula-1/race-weather-lab";
import { SiteShell } from "@/components/site-shell";
import { weatherLabPath } from "@/lib/race-weather-lab";

export const metadata: Metadata = {
  title: "Car 19 Weather Lab",
  description: "Stress-test 576 strategies against six weather and safety-car schedules, compare their points and inspect every lap.",
  alternates: { canonical: weatherLabPath, languages: { en: weatherLabPath, "zh-CN": "/zh" + weatherLabPath } },
};

export default function Page() {
  return <SiteShell locale="en" route="formula-1" alternateHref={"/zh" + weatherLabPath}><RaceWeatherLab locale="en" /></SiteShell>;
}

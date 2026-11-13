import type { Metadata } from "next";
import { RaceStrategyReviewCase } from "@/components/formula-1/race-strategy-review-case";
import { SiteShell } from "@/components/site-shell";
import { reviewPath } from "@/lib/race-strategy-review";

export const metadata: Metadata = {
  title: "Pit Strategy Review",
  description: "Compare ten pit strategies on the same grid slot and track the difference through each of twelve laps.",
  alternates: { canonical: reviewPath, languages: { en: reviewPath, "zh-CN": "/zh" + reviewPath } },
};

export default function Page() {
  return <SiteShell locale="en" route="formula-1" alternateHref={"/zh" + reviewPath}>
    <RaceStrategyReviewCase locale="en" />
  </SiteShell>;
}

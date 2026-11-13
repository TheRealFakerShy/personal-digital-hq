import type { Metadata } from "next";
import { ExperimentDeckCase } from "@/components/experiment-deck-case";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "Experiment Deck",
  description: "Eight interactive challenges about racing, city shade, fishing probability and project decisions.",
  alternates: {
    canonical: "/explore/experiment-cards",
    languages: { en: "/explore/experiment-cards", "zh-CN": "/zh/explore/experiment-cards" },
  },
};

export default function Page() {
  return <SiteShell locale="en" alternateHref="/zh/explore/experiment-cards">
    <ExperimentDeckCase locale="en" />
  </SiteShell>;
}

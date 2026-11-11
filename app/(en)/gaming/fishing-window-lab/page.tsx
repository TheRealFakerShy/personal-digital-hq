import type { Metadata } from "next";
import { FishingWindowLabCase } from "@/components/gaming/fishing-window-lab-case";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "Fishing Window Lab",
  description: "Compare setup, Intuition and target catches across fishing windows. Replay individual actions and export both plans.",
  alternates: {
    canonical: "/gaming/fishing-window-lab",
    languages: { en: "/gaming/fishing-window-lab", "zh-CN": "/zh/gaming/fishing-window-lab" },
  },
};

export default function Page() {
  return <SiteShell locale="en" route="gaming" alternateHref="/zh/gaming/fishing-window-lab">
    <FishingWindowLabCase locale="en" />
  </SiteShell>;
}

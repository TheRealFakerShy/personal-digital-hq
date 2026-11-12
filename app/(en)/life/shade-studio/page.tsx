import type { Metadata } from "next";
import { ShadeStudioCase } from "@/components/shade-studio-case";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "Shade Studio",
  description: "Explore six cities with a side-by-side block and walking route. Compare canopy and tower shadows by date and local time.",
  alternates: {
    canonical: "/life/shade-studio",
    languages: { en: "/life/shade-studio", "zh-CN": "/zh/life/shade-studio" },
  },
};

export default function Page() {
  return <SiteShell locale="en" route="life" alternateHref="/zh/life/shade-studio">
    <ShadeStudioCase locale="en" />
  </SiteShell>;
}

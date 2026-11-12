import type { Metadata } from "next";
import { ShadeStudioCase } from "@/components/shade-studio-case";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "Shade Studio",
  description: "Compare canopy and tower shadows in six cities, and find departure windows that meet your shade or sunlight target.",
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

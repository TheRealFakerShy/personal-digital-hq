import type { Metadata } from "next";
import { RouteBuilderCase } from "@/components/route-builder-case";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "Route Builder",
  description: "Arrange projects, racing games, creative tools and field notes into a route. Load six ready-made routes or share a route of your own.",
  alternates: {
    canonical: "/explore/route-builder",
    languages: { en: "/explore/route-builder", "zh-CN": "/zh/explore/route-builder" },
  },
};

export default function Page() {
  return <SiteShell locale="en" alternateHref="/zh/explore/route-builder">
    <RouteBuilderCase locale="en" />
  </SiteShell>;
}

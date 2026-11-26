import type { Metadata } from "next";
import { ExplorePage } from "@/components/explore-page";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "Explore · The Signal Atlas",
  description: "Open Jinglin Li’s project archive, racing simulations, Singapore notes, Parallel Stories and Decision Wind Tunnel, or search the site collection.",
  alternates: { canonical: "/explore", languages: { en: "/explore", "zh-CN": "/zh/explore" } },
};

export default function Page() {
  return <SiteShell locale="en" alternateHref="/zh/explore"><ExplorePage locale="en" /></SiteShell>;
}

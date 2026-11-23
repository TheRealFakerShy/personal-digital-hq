import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { ContourPress } from "@/components/life/contour-press";
import { contourPath } from "@/lib/contour-studies";

export const metadata: Metadata = {
  title: "Contour Press",
  description: "Shape six original terrains, trace their contours, inspect changing coastlines and print your own landscape poster.",
  alternates: { canonical: contourPath, languages: { en: contourPath, "zh-CN": "/zh" + contourPath } },
};

export default function Page() {
  return <SiteShell locale="en" route="life" alternateHref={"/zh" + contourPath}><ContourPress locale="en" /></SiteShell>;
}

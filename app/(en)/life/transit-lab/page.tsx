import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { TransitLab } from "@/components/transit-lab";
import { transitPath } from "@/lib/transit-network";

export const metadata: Metadata = {
  title: "Transit Transfer Lab",
  description: "Plan a leg-by-leg rail journey, replay transfers and compare service disruptions in eight fictional timetable studies.",
  alternates: { canonical: transitPath, languages: { en: transitPath, "zh-CN": "/zh" + transitPath } },
};

export default function Page() {
  return <SiteShell locale="en" route="life" alternateHref={"/zh" + transitPath}><TransitLab locale="en" /></SiteShell>;
}

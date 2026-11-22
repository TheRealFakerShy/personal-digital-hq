import type { Metadata } from "next";
import { StewardsRoom } from "@/components/formula-1/stewards-room";
import { SiteShell } from "@/components/site-shell";
import { stewardsPath } from "@/lib/stewards-room";

export const metadata: Metadata = {
  title: "Stewards’ Room",
  description: "Review six fictional racing incidents, scrub the evidence and make your own decision.",
  alternates: { canonical: stewardsPath, languages: { en: stewardsPath, "zh-CN": "/zh" + stewardsPath } },
};

export default function Page() {
  return <SiteShell locale="en" route="formula-1" alternateHref={"/zh" + stewardsPath}><StewardsRoom locale="en" /></SiteShell>;
}

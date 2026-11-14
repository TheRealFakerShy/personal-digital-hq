import type { Metadata } from "next";
import { ConceptCompass } from "@/components/concept-compass";
import { SiteShell } from "@/components/site-shell";
import { conceptPath } from "@/lib/concept-routes";

export const metadata: Metadata = {
  title: "Question Compass",
  description: "Eight questions and 32 hands-on stops across projects, racing, city life and creative tools.",
  alternates: { canonical: conceptPath, languages: { en: conceptPath, "zh-CN": "/zh" + conceptPath } },
};

export default function Page() {
  return <SiteShell locale="en" alternateHref={"/zh" + conceptPath}><ConceptCompass locale="en" /></SiteShell>;
}

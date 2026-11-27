import type { Metadata } from "next";
import { ResiliencePage } from "@/components/resilience/resilience-page";
import { SiteShell } from "@/components/site-shell";
import { resilienceDescription, resiliencePath, resilienceTitle } from "@/lib/resilience-route";

export const metadata: Metadata = {
  title: resilienceTitle.en,
  description: resilienceDescription.en,
  alternates: { canonical: resiliencePath, languages: { en: resiliencePath, "zh-CN": "/zh" + resiliencePath } },
};

export default function Page() {
  return <SiteShell locale="en" alternateHref={"/zh" + resiliencePath}><ResiliencePage locale="en"/></SiteShell>;
}

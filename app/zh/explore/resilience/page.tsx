import type { Metadata } from "next";
import { ResiliencePage } from "@/components/resilience/resilience-page";
import { SiteShell } from "@/components/site-shell";
import { resilienceDescription, resiliencePath, resilienceTitle } from "@/lib/resilience-route";

export const metadata: Metadata = {
  title: resilienceTitle.zh,
  description: resilienceDescription.zh,
  alternates: { canonical: "/zh" + resiliencePath, languages: { en: resiliencePath, "zh-CN": "/zh" + resiliencePath } },
};

export default function Page() {
  return <SiteShell locale="zh" alternateHref={resiliencePath}><ResiliencePage locale="zh"/></SiteShell>;
}

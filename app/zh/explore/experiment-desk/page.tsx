import type { Metadata } from "next";
import { ExperimentDeskPage } from "@/components/experiment-desk/experiment-desk-page";
import { SiteShell } from "@/components/site-shell";
import { deskDescription, deskPath, deskTitle } from "@/lib/experiment-record";

export const metadata: Metadata = {
  title: deskTitle.zh,
  description: deskDescription.zh,
  alternates: { canonical: "/zh" + deskPath, languages: { en: deskPath, "zh-CN": "/zh" + deskPath } },
};

export default function Page() {
  return <SiteShell locale="zh" alternateHref={deskPath}><ExperimentDeskPage locale="zh"/></SiteShell>;
}

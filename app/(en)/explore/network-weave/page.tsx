import type { Metadata } from "next";
import { WeavePage } from "@/components/network-weave/weave-page";
import { SiteShell } from "@/components/site-shell";
import { weaveDescription, weavePath, weaveTitle } from "@/lib/network-weave";
export const metadata: Metadata = {
  title: weaveTitle.en,
  description: weaveDescription.en,
  alternates: { canonical: '' + weavePath, languages: { en: weavePath, "zh-CN": "/zh" + weavePath } },
};
export default function Page() {
  return <SiteShell locale="en" alternateHref="/zh/explore/network-weave"><WeavePage locale="en" /></SiteShell>;
}

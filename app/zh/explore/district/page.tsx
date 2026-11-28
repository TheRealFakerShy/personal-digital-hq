import type { Metadata } from "next";
import { DistrictPage } from "@/components/district/district-page";
import { SiteShell } from "@/components/site-shell";
import { districtDescription, districtPath, districtTitle } from "@/lib/district-route";

export const metadata: Metadata = {
  title: districtTitle.zh,
  description: districtDescription.zh,
  alternates: { canonical: "/zh" + districtPath, languages: { en: districtPath, "zh-CN": "/zh" + districtPath } },
};

export default function Page() {
  return <SiteShell locale="zh" alternateHref={districtPath}><DistrictPage locale="zh"/></SiteShell>;
}

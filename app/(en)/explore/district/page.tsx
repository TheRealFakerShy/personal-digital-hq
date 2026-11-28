import type { Metadata } from "next";
import { DistrictPage } from "@/components/district/district-page";
import { SiteShell } from "@/components/site-shell";
import { districtDescription, districtPath, districtTitle } from "@/lib/district-route";

export const metadata: Metadata = {
  title: districtTitle.en,
  description: districtDescription.en,
  alternates: { canonical: districtPath, languages: { en: districtPath, "zh-CN": "/zh" + districtPath } },
};

export default function Page() {
  return <SiteShell locale="en" alternateHref={"/zh" + districtPath}><DistrictPage locale="en"/></SiteShell>;
}

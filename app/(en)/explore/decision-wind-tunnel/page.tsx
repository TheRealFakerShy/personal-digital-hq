import type { Metadata } from "next";
import { WindTunnelCase } from "@/components/wind-tunnel-case";
import { SiteShell } from "@/components/site-shell";
import { windTunnelDescription, windTunnelPath, windTunnelTitle } from "@/lib/decision-wind-tunnel";

export const metadata: Metadata = {
  title: windTunnelTitle.en,
  description: windTunnelDescription.en,
  alternates: { canonical: windTunnelPath, languages: { en: windTunnelPath, "zh-CN": "/zh" + windTunnelPath } },
};

export default function Page() {
  return <SiteShell locale="en" alternateHref={"/zh" + windTunnelPath}><WindTunnelCase locale="en" /></SiteShell>;
}

import type { Metadata } from "next";
import { WindTunnelCase } from "@/components/wind-tunnel-case";
import { SiteShell } from "@/components/site-shell";
import { windTunnelDescription, windTunnelPath, windTunnelTitle } from "@/lib/decision-wind-tunnel";

export const metadata: Metadata = {
  title: windTunnelTitle.zh,
  description: windTunnelDescription.zh,
  alternates: { canonical: "/zh" + windTunnelPath, languages: { en: windTunnelPath, "zh-CN": "/zh" + windTunnelPath } },
};

export default function Page() {
  return <SiteShell locale="zh" alternateHref={windTunnelPath}><WindTunnelCase locale="zh" /></SiteShell>;
}

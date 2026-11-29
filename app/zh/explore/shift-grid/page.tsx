import type { Metadata } from "next";
import { ShiftGridPage } from "@/components/shift-grid/shift-grid-page";
import { SiteShell } from "@/components/site-shell";
import { shiftGridDescription, shiftGridPath, shiftGridTitle } from "@/lib/shift-grid";

export const metadata: Metadata = {
  title: shiftGridTitle.zh,
  description: shiftGridDescription.zh,
  alternates: { canonical: "/zh" + shiftGridPath, languages: { en: shiftGridPath, "zh-CN": "/zh" + shiftGridPath } },
  openGraph: { images: [{ url: "/covers/shift-grid.webp", width: 1200, height: 800 }] },
};

export default function Page() {
  return <SiteShell locale="zh" alternateHref={shiftGridPath}><ShiftGridPage locale="zh" /></SiteShell>;
}

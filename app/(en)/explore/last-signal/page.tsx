import type { Metadata } from "next";
import { LastSignalPage } from "@/components/last-signal/last-signal-page";
import { SiteShell } from "@/components/site-shell";
import { lastSignalPath, signalDescription, signalTitle } from "@/lib/last-signal";

export const metadata: Metadata = {
  title: signalTitle.en,
  description: signalDescription.en,
  openGraph: { images: [{ url: "/covers/last-signal.webp", width: 1200, height: 800 }] },
  alternates: { canonical: lastSignalPath, languages: { en: lastSignalPath, "zh-CN": "/zh" + lastSignalPath } },
};

export default function Page() {
  return <SiteShell locale="en" alternateHref={"/zh" + lastSignalPath}><LastSignalPage locale="en" /></SiteShell>;
}

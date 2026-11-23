import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { MicrogridLab } from "@/components/work/microgrid-lab";
import { gridPath } from "@/lib/microgrid-studies";

export const metadata: Metadata = {
  title: "Microgrid Dispatch",
  description: "Schedule solar, grid imports and batteries through six microgrid scenarios. Compare cost, carbon and outage coverage.",
  alternates: { canonical: gridPath, languages: { en: gridPath, "zh-CN": "/zh" + gridPath } },
};

export default function Page() {
  return <SiteShell locale="en" route="work" alternateHref={"/zh" + gridPath}><MicrogridLab locale="en" /></SiteShell>;
}

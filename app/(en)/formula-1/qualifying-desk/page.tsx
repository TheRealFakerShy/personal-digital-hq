import type { Metadata } from "next";
import { QualifyingCase } from "@/components/formula-1/qualifying-case";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "Qualifying Desk",
  description: "Call the pit release in five fictional qualifying sessions. Compare out-laps, replay traffic and yellow flags, and export every release option.",
  alternates: {
    canonical: "/formula-1/qualifying-desk",
    languages: { en: "/formula-1/qualifying-desk", "zh-CN": "/zh/formula-1/qualifying-desk" },
  },
};

export default function Page() {
  return <SiteShell locale="en" route="formula-1" alternateHref="/zh/formula-1/qualifying-desk">
    <QualifyingCase locale="en" />
  </SiteShell>;
}

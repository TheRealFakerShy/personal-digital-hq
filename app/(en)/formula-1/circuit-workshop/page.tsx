import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { CircuitWorkshopCase } from "@/components/formula-1/circuit-workshop-case";

export const metadata: Metadata = {
  title: "Circuit Workshop — Draw the circuit. Drive the lap.",
  description: "Design your own racing circuit and drive a timed lap. Compare three sectors against a reference car and share the editable layout.",
  alternates: {
    canonical: "/formula-1/circuit-workshop",
    languages: { en: "/formula-1/circuit-workshop", "zh-CN": "/zh/formula-1/circuit-workshop" },
  },
};

export default function Page() {
  return <SiteShell locale="en" route="formula-1" alternateHref="/zh/formula-1/circuit-workshop"><CircuitWorkshopCase locale="en" /></SiteShell>;
}

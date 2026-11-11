import type { Metadata } from "next";
import { FieldArchiveCase } from "@/components/field-archive-case";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "Work & Notes Archive",
  description: "Browse Jinglin Li’s published projects, field notes and interactive tools by year and topic. Compare records and trace them back to the original work.",
  alternates: {
    canonical: "/explore/field-archive",
    languages: { en: "/explore/field-archive", "zh-CN": "/zh/explore/field-archive" },
  },
};

export default function Page() {
  return <SiteShell locale="en" alternateHref="/zh/explore/field-archive"><FieldArchiveCase locale="en" /></SiteShell>;
}

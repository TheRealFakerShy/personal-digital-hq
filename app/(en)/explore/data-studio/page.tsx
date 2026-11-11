import type { Metadata } from "next";
import { DataStudioCase } from "@/components/data-studio-case";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "Data Studio — Plot and inspect a table",
  description: "Plot a CSV or TSV as a line chart, scatter plot or histogram. Compare columns, inspect and filter rows, and export the chart and data.",
  alternates: {
    canonical: "/explore/data-studio",
    languages: { en: "/explore/data-studio", "zh-CN": "/zh/explore/data-studio" },
  },
};

export default function Page() {
  return <SiteShell locale="en" alternateHref="/zh/explore/data-studio"><DataStudioCase locale="en" /></SiteShell>;
}

import type { Metadata } from "next";
import { ParallelPage } from "@/components/parallel-page";
import { SiteShell } from "@/components/site-shell";
import { parallelDescription, parallelPath, parallelTitle } from "@/lib/parallel-stories";

export const metadata: Metadata = {
  title: parallelTitle.en,
  description: parallelDescription.en,
  alternates: { canonical: parallelPath, languages: { en: parallelPath, "zh-CN": "/zh" + parallelPath } },
};

export default function Page() {
  return <SiteShell locale="en" alternateHref={"/zh" + parallelPath}><ParallelPage locale="en" /></SiteShell>;
}

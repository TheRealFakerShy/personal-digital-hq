import type { Metadata } from "next";
import { LearningAtlasCase } from "@/components/learning-atlas-case";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "Learning Atlas",
  description: "Follow five questions through Jinglin Li’s informatics, systems engineering and management studies, with links to projects and personal notes.",
  alternates: {
    canonical: "/explore/learning-atlas",
    languages: { en: "/explore/learning-atlas", "zh-CN": "/zh/explore/learning-atlas" },
  },
};

export default function Page() {
  return <SiteShell locale="en" alternateHref="/zh/explore/learning-atlas">
    <LearningAtlasCase locale="en" />
  </SiteShell>;
}

import type { Metadata } from "next";
import { ConceptCompass } from "@/components/concept-compass";
import { SiteShell } from "@/components/site-shell";
import { conceptPath } from "@/lib/concept-routes";

export const metadata: Metadata = {
  title: "问题罗盘",
  description: "八个问题、三十二个动手任务，串起项目、赛车、城市生活与创作工具。",
  alternates: { canonical: "/zh" + conceptPath, languages: { en: conceptPath, "zh-CN": "/zh" + conceptPath } },
};

export default function Page() {
  return <SiteShell locale="zh" alternateHref={conceptPath}><ConceptCompass locale="zh" /></SiteShell>;
}

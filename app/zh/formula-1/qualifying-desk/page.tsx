import type { Metadata } from "next";
import { QualifyingCase } from "@/components/formula-1/qualifying-case";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "排位发车台",
  description: "五场原创排位挑战，按秒决定出站，比较暖胎、慢车与黄旗的影响，回放分段和排位成绩。",
  alternates: {
    canonical: "/zh/formula-1/qualifying-desk",
    languages: { en: "/formula-1/qualifying-desk", "zh-CN": "/zh/formula-1/qualifying-desk" },
  },
};

export default function Page() {
  return <SiteShell locale="zh" route="formula-1" alternateHref="/formula-1/qualifying-desk">
    <QualifyingCase locale="zh" />
  </SiteShell>;
}

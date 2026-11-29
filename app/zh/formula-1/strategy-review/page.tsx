import type { Metadata } from "next";
import { RaceStrategyReviewCase } from "@/components/formula-1/race-strategy-review-case";
import { SiteShell } from "@/components/site-shell";
import { reviewPath } from "@/lib/race-strategy-review";

export const metadata: Metadata = {
  title: "进站策略对照",
  description: "从相同发车位比较 64 套进站策略，查看逐圈差距并找出变化最大的圈。",
  alternates: { canonical: "/zh" + reviewPath, languages: { en: reviewPath, "zh-CN": "/zh" + reviewPath } },
};

export default function Page() {
  return <SiteShell locale="zh" route="formula-1" alternateHref={reviewPath}>
    <RaceStrategyReviewCase locale="zh" />
  </SiteShell>;
}

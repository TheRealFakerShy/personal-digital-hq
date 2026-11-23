import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { TransitLab } from "@/components/transit-lab";
import { transitPath } from "@/lib/transit-network";

export const metadata: Metadata = {
  title: "轨道换乘实验室",
  description: "北京与新加坡背景下的八个虚构案例，逐段回放换乘，对比停运前后路线，查找最晚准时进站时间。",
  alternates: { canonical: "/zh" + transitPath, languages: { en: transitPath, "zh-CN": "/zh" + transitPath } },
};

export default function Page() {
  return <SiteShell locale="zh" route="life" alternateHref={transitPath}><TransitLab locale="zh" /></SiteShell>;
}

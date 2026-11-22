import type { Metadata } from "next";
import { StewardsRoom } from "@/components/formula-1/stewards-room";
import { SiteShell } from "@/components/site-shell";
import { stewardsPath } from "@/lib/stewards-room";

export const metadata: Metadata = {
  title: "赛会调查室",
  description: "逐帧查看六个原创赛车调查案例，核对证据、作出判定，再打开逐案复盘。",
  alternates: { canonical: "/zh" + stewardsPath, languages: { en: stewardsPath, "zh-CN": "/zh" + stewardsPath } },
};

export default function Page() {
  return <SiteShell locale="zh" route="formula-1" alternateHref={stewardsPath}><StewardsRoom locale="zh" /></SiteShell>;
}

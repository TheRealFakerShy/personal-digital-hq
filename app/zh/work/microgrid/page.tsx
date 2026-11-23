import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { MicrogridLab } from "@/components/work/microgrid-lab";
import { gridPath } from "@/lib/microgrid-studies";

export const metadata: Metadata = {
  title: "微电网调度台",
  description: "用六个微电网案例调度光伏、储能和外购电，比较电费、碳排以及停电时的供电缺口。",
  alternates: { canonical: "/zh" + gridPath, languages: { en: gridPath, "zh-CN": "/zh" + gridPath } },
};

export default function Page() {
  return <SiteShell locale="zh" route="work" alternateHref={gridPath}><MicrogridLab locale="zh" /></SiteShell>;
}

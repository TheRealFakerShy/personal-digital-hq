import type { Metadata } from "next";
import { FishingWindowLabCase } from "@/components/gaming/fishing-window-lab-case";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "鱼皇窗口实验台",
  description: "比较两套出钓方案，逐步回放前置鱼、鱼识和目标鱼的模拟过程，计算多个窗口的累计成功率。",
  alternates: {
    canonical: "/zh/gaming/fishing-window-lab",
    languages: { en: "/gaming/fishing-window-lab", "zh-CN": "/zh/gaming/fishing-window-lab" },
  },
};

export default function Page() {
  return <SiteShell locale="zh" route="gaming" alternateHref="/gaming/fishing-window-lab">
    <FishingWindowLabCase locale="zh" />
  </SiteShell>;
}

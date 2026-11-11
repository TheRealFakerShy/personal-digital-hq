import type { Metadata } from "next";
import { DataStudioCase } from "@/components/data-studio-case";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "数据画室 — 绘图、筛选与查表",
  description: "导入 CSV 或 TSV，绘制折线图、散点图或直方图。对照两列、筛选记录、回查原表，导出图表和数据。",
  alternates: {
    canonical: "/zh/explore/data-studio",
    languages: { en: "/explore/data-studio", "zh-CN": "/zh/explore/data-studio" },
  },
};

export default function Page() {
  return <SiteShell locale="zh" alternateHref="/explore/data-studio"><DataStudioCase locale="zh" /></SiteShell>;
}

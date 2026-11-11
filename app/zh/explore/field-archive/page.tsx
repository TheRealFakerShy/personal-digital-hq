import type { Metadata } from "next";
import { FieldArchiveCase } from "@/components/field-archive-case";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = {
  title: "作品与经历档案",
  description: "按年份和主题浏览李京霖公开的项目、生活随笔与互动工具。并排对照两项，回看原始作品和材料。",
  alternates: {
    canonical: "/zh/explore/field-archive",
    languages: { en: "/explore/field-archive", "zh-CN": "/zh/explore/field-archive" },
  },
};

export default function Page() {
  return <SiteShell locale="zh" alternateHref="/explore/field-archive"><FieldArchiveCase locale="zh" /></SiteShell>;
}

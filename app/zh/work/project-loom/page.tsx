import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { ProjectLoomCase } from "@/components/work/project-loom-case";
export const metadata: Metadata = { title: "项目编排台 — 事情很多，先后要清楚", description: "自建任务依赖网络，识别关键路径与总时差，试算工期变化，比较项目，并导出可续改 JSON、进度 CSV 和完整笔记。", alternates: { canonical: "/zh/work/project-loom", languages: { en: "/work/project-loom", "zh-CN": "/zh/work/project-loom" } } };
export default function Page() { return <SiteShell locale="zh" route="work" alternateHref="/work/project-loom"><ProjectLoomCase locale="zh"/></SiteShell>; }

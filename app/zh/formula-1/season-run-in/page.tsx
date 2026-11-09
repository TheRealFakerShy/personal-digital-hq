import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { SeasonRunInCase } from "@/components/formula-1/season-run-in-case";
export const metadata: Metadata = { title: "赛季争冠推演台 — 把争冠悬念逐场算清", description: "编辑两位车手的起始积分、正赛和冲刺赛结果，比较追分路径、积分领先与单场结果矩阵，分享或导出完整方案。", alternates: { canonical: "/zh/formula-1/season-run-in", languages: { en: "/formula-1/season-run-in", "zh-CN": "/zh/formula-1/season-run-in" } } };
export default function Page() { return <SiteShell locale="zh" route="formula-1" alternateHref="/formula-1/season-run-in"><SeasonRunInCase locale="zh"/></SiteShell>; }

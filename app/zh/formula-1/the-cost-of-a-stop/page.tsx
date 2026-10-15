import { articleSharing } from "@/lib/article-sharing";
import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { StrategyArticle } from "@/components/formula-1/strategy-article";
import "@/styles/strategy.css";

export const metadata: Metadata = { ...articleSharing("formula-1", "zh"), title: "一次进站的代价", description: "2019 匈牙利站策略研究与可调整、分享及导出数据的进站追击实验。", alternates: { canonical: "/zh/formula-1/the-cost-of-a-stop", languages: { en: "/formula-1/the-cost-of-a-stop", "zh-CN": "/zh/formula-1/the-cost-of-a-stop" } } };
export default function Page() { return <SiteShell locale="zh" route="formula-1" alternateHref="/formula-1/the-cost-of-a-stop"><StrategyArticle locale="zh" /></SiteShell>; }

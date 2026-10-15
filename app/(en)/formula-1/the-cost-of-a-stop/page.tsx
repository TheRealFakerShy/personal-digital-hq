import { articleSharing } from "@/lib/article-sharing";
import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { StrategyArticle } from "@/components/formula-1/strategy-article";
import "@/styles/strategy.css";

export const metadata: Metadata = { ...articleSharing("formula-1", "en"), title: "The cost of a stop", description: "A sourced Hungary 2019 race study and an interactive pit-stop strategy desk with shareable scenarios and CSV export.", alternates: { canonical: "/formula-1/the-cost-of-a-stop", languages: { en: "/formula-1/the-cost-of-a-stop", "zh-CN": "/zh/formula-1/the-cost-of-a-stop" } } };
export default function Page() { return <SiteShell locale="en" route="formula-1" alternateHref="/zh/formula-1/the-cost-of-a-stop"><StrategyArticle locale="en" /></SiteShell>; }

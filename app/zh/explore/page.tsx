import { TimeRoute } from "@/components/time-route";
import { ThresholdMap } from "@/components/threshold-map";
import { DecisionReplay } from "@/components/decision-replay";
import { CrossLens } from "@/components/cross-lens";
import { ExhibitionEntry } from "@/components/exhibition/exhibition-page";
import { ContentDirectory } from "@/components/content-directory";
import type { Metadata } from "next";
import { ArticleAtlas } from "@/components/article-atlas";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = { title: "探索 · 信号图谱", description: "从原作展厅与跨栏目路线出发，探索李京霖的作品、案例和互动工具；带着问题阅读，也可导出自己的路线手记。", alternates: { canonical: "/zh/explore", languages: { en: "/explore", "zh-CN": "/zh/explore" } } };
export default function Page() { return <SiteShell locale="zh" alternateHref="/explore"><ArticleAtlas locale="zh" /><TimeRoute locale="zh" /><DecisionReplay locale="zh" /><ThresholdMap locale="zh" /><CrossLens locale="zh" /><div className="exhibition-directory-entry"><ExhibitionEntry locale="zh"/></div><ContentDirectory locale="zh" /></SiteShell>; }

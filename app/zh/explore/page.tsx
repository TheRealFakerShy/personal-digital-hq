import { ContentDirectory } from "@/components/content-directory";
import type { Metadata } from "next";
import { ArticleAtlas } from "@/components/article-atlas";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = { title: "探索 · 信号图谱", description: "沿八条跨栏目路线，探索李京霖的原作、案例和互动工具；带着问题阅读，也可导出自己的路线手记。", alternates: { canonical: "/zh/explore", languages: { en: "/explore", "zh-CN": "/zh/explore" } } };
export default function Page() { return <SiteShell locale="zh" alternateHref="/explore"><ArticleAtlas locale="zh" /><ContentDirectory locale="zh" /></SiteShell>; }

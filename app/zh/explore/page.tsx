import { ContentDirectory } from "@/components/content-directory";
import type { Metadata } from "next";
import { ArticleAtlas } from "@/components/article-atlas";
import { SiteShell } from "@/components/site-shell";

export const metadata: Metadata = { title: "探索 · 信号图谱", description: "通过概念关联、主题阅读路线和浏览器本地清单，探索 Ronaldo Li 的案例与交互实验。", alternates: { canonical: "/zh/explore", languages: { en: "/explore", "zh-CN": "/zh/explore" } } };
export default function Page() { return <SiteShell locale="zh" alternateHref="/explore"><ArticleAtlas locale="zh" /><ContentDirectory locale="zh" /></SiteShell>; }

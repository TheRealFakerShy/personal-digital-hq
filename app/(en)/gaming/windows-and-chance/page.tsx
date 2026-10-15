import { articleSharing } from "@/lib/article-sharing";
import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { FishingArticle } from "@/components/gaming/fishing-article";
import { fishingContent } from "@/lib/fishing-content";

export const metadata: Metadata = { ...articleSharing("gaming", "en"), ...fishingContent.en.metadata, alternates: { canonical: "/gaming/windows-and-chance", languages: { en: "/gaming/windows-and-chance", "zh-CN": "/zh/gaming/windows-and-chance" } } };
export default function Page() { return <SiteShell locale="en" route="gaming" alternateHref="/zh/gaming/windows-and-chance"><FishingArticle content={fishingContent.en} /></SiteShell>; }

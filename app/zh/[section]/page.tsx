import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/page-intro";
import { SiteShell } from "@/components/site-shell";
import NowContent from "@/content/zh/now/foundation.mdx";
import { pages, routes, type RouteKey } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() { return routes.map((section) => ({ section })); }
function valid(section: string): section is RouteKey { return routes.includes(section as RouteKey); }
export async function generateMetadata({ params }: { params: Promise<{ section: string }> }): Promise<Metadata> { const { section } = await params; if (!valid(section)) return {}; const [title, description] = pages.zh[section]; return { title, description, alternates: { canonical: `/zh/${section}`, languages: { en: `/${section}`, "zh-CN": `/zh/${section}` } } }; }
export default async function Page({ params }: { params: Promise<{ section: string }> }) { const { section } = await params; if (!valid(section)) notFound(); const [title, summary] = pages.zh[section]; return <SiteShell locale="zh" route={section}><PageIntro locale="zh" route={section} title={title} summary={summary}>{section === "now" ? <NowContent /> : undefined}</PageIntro></SiteShell>; }

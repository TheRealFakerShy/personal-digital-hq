import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageIntro } from "@/components/page-intro";
import { SiteShell } from "@/components/site-shell";
import NowContent from "@/content/en/now/foundation.mdx";
import { pages, routes, type RouteKey } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() { return routes.map((section) => ({ section })); }
function valid(section: string): section is RouteKey { return routes.includes(section as RouteKey); }
export async function generateMetadata({ params }: { params: Promise<{ section: string }> }): Promise<Metadata> { const { section } = await params; if (!valid(section)) return {}; const [title, description] = pages.en[section]; return { title, description, alternates: { canonical: `/${section}`, languages: { en: `/${section}`, "zh-CN": `/zh/${section}` } } }; }
export default async function Page({ params }: { params: Promise<{ section: string }> }) { const { section } = await params; if (!valid(section)) notFound(); const [title, summary] = pages.en[section]; return <SiteShell locale="en" route={section}><PageIntro locale="en" route={section} title={title} summary={summary}>{section === "now" ? <NowContent /> : undefined}</PageIntro></SiteShell>; }

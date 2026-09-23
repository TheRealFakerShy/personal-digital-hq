import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PillarPage } from "@/components/pillar-page";
import { ProfilePage } from "@/components/profile-page";
import { SiteShell } from "@/components/site-shell";
import { isPillarId, pillarContent } from "@/lib/pillar-content";
import { isProfileId, profileContent } from "@/lib/profile-content";
import { pages, routes, type RouteKey } from "@/lib/site";

export const dynamicParams = false;
export function generateStaticParams() { return routes.map((section) => ({ section })); }
function valid(section: string): section is RouteKey { return routes.includes(section as RouteKey); }
export async function generateMetadata({ params }: { params: Promise<{ section: string }> }): Promise<Metadata> { const { section } = await params; if (!valid(section)) return {}; const [fallbackTitle, fallbackDescription] = pages.zh[section]; const metadata = isPillarId(section) ? pillarContent.zh[section].metadata : isProfileId(section) ? profileContent.zh[section].metadata : { title: fallbackTitle, description: fallbackDescription }; return { ...metadata, alternates: { canonical: `/zh/${section}`, languages: { en: `/${section}`, "zh-CN": `/zh/${section}` } } }; }
export default async function Page({ params }: { params: Promise<{ section: string }> }) { const { section } = await params; if (!valid(section)) notFound(); return <SiteShell locale="zh" route={section}>{isPillarId(section) ? <PillarPage content={pillarContent.zh[section]} /> : isProfileId(section) ? <ProfilePage content={profileContent.zh[section]} /> : null}</SiteShell>; }

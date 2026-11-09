import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { SeasonRunInCase } from "@/components/formula-1/season-run-in-case";
export const metadata: Metadata = { title: "Season Run-in — Two Rivals, One Final Flag", description: "Build a two-driver full-points run-in, compare race and sprint scenarios, inspect lead changes and share or export your complete assumptions.", alternates: { canonical: "/formula-1/season-run-in", languages: { en: "/formula-1/season-run-in", "zh-CN": "/zh/formula-1/season-run-in" } } };
export default function Page() { return <SiteShell locale="en" route="formula-1" alternateHref="/zh/formula-1/season-run-in"><SeasonRunInCase locale="en"/></SiteShell>; }

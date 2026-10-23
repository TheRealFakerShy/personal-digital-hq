import type { Metadata } from "next";
import { SiteShell } from "@/components/site-shell";
import { StartSequence } from "@/components/life/start-sequence";
export const metadata: Metadata = { title: "Start Sequence — An original racing-start game", description: "Five lights, random waits and two modes: make a clean start or hold for the right signal. Five-round records, keyboard and touch controls.", alternates: { canonical: "/life/start-sequence", languages: { en: "/life/start-sequence", "zh-CN": "/zh/life/start-sequence" } } };
export default function Page() { return <SiteShell locale="en" route="life" alternateHref="/zh/life/start-sequence"><StartSequence locale="en"/></SiteShell>; }

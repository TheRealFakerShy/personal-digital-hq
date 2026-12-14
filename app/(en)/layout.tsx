import type { Metadata } from "next";
import type { ReactNode } from "react";
import { siteUrl } from "@/lib/site";
import "@/styles/globals.css";
import "@/styles/experience.css";
import "@/styles/exploration.css";
import "@/styles/connections.css";
import "@/styles/portrait-navigation.css";
import "@/styles/signal-expansion.css";
import "@/styles/cv-entry.css";
import "@/styles/personal-expansion.css";
import "@/styles/fish-watch.css";
import "@/styles/race-data.css";
import "@/styles/field-notebooks.css";
import "@/styles/life-expansion.css";
import "@/styles/city-creative.css";
import "@/styles/city-observatory.css";
import "@/styles/worldwide-reading.css";
import "@/styles/shared-replay.css";
import "@/styles/telemetry-window.css";
import "@/styles/systems-fieldbook.css";
import "@/styles/case-desks.css";
import "@/styles/urban-notebook.css";
import "@/styles/bike-objective.css";
import "@/styles/cusd-sourcebook.css";
import "@/styles/service-planning.css";
import "@/styles/reading-journal.css";
import "@/styles/rule-change.css";
import "@/styles/decision-theatre.css";
import "@waline/client/style";
import "@/styles/community-raid.css";
import "@/styles/portable-workspace.css";
import "@/styles/advanced-desks.css";
import "@/styles/decision-journal.css";
import "@/styles/resource-horizon.css";
import "@/styles/session-anthology.css";
import "@/styles/account-media-play.css";
import "@/styles/reading-companion.css";
import "@/styles/guided-reading.css";
import "@/styles/editorial-layout.css";
import "@/styles/exhibition-editorial.css";
import "@/styles/mega-navigation.css";
import "@/styles/singapore-chapter.css";
import "@/styles/evidence-studio.css";
import "@/styles/source-play.css";
import "@/styles/brand-play.css";
import "@/styles/offer-studio.css";
import "@/styles/exhibition.css";
import "@/styles/project-routes.css";
import "@/styles/project-reading.css";
import "@/styles/negotiation-rehearsal.css";
import "@/styles/signal-scenarios.css";
import "@/styles/site-atlas.css";
import { languageInit } from "@/lib/language-preference";
import "@/styles/immersive-design.css";
import "@/styles/upclose.css";
import "@/styles/site-finish.css";
import "@/styles/editorial-cover.css";
import "@/styles/editorial-measures.css";
import "@/styles/edition.css";
import "@/styles/folio.css";
import "@/styles/screening.css";
import { displayInit } from "@/lib/display-preferences";
import { themeInit } from "@/lib/theme";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  icons: { icon: "/brand/ljl-favicon.svg" },
  title: { default: "Ronaldo Li — Personal Digital HQ", template: "%s — Ronaldo Li" },
  description: "One mind. Four signals: work, Formula 1, gaming, and life.",
  alternates: { canonical: "/", languages: { en: "/", "zh-CN": "/zh" } },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning><head><link rel="alternate" type="application/rss+xml" title="Ronaldo Li · Life & Notes" href={`${siteUrl}/feed.xml`}/><link rel="alternate" type="application/feed+json" title="Ronaldo Li · JSON Feed" href={`${siteUrl}/feed.json`}/><script dangerouslySetInnerHTML={{ __html: languageInit }} /><script dangerouslySetInnerHTML={{ __html: themeInit }} /><script dangerouslySetInnerHTML={{__html:displayInit}}/></head>
      <body>{children}</body>
    </html>
  );
}

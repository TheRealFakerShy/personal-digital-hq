import type { Metadata } from "next";
import { RaceFilmPage } from "@/components/race-film/race-film-page";
import { SiteShell } from "@/components/site-shell";
import { filmDeck, filmPath, filmTitle } from "@/lib/race-film-entry";

export const metadata: Metadata = {
  title: filmTitle.zh,
  description: filmDeck.zh,
  alternates: { canonical: "/zh" + filmPath, languages: { en: filmPath, "zh-CN": "/zh" + filmPath } },
  openGraph: { images: [{ url: "/covers/race-film.webp", width: 1200, height: 800 }] },
};

export default function Page() {
  return <SiteShell locale="zh" route="formula-1" alternateHref={filmPath}><RaceFilmPage locale="zh" /></SiteShell>;
}

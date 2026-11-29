import type { Metadata } from "next";
import { RaceFilmPage } from "@/components/race-film/race-film-page";
import { SiteShell } from "@/components/site-shell";
import { filmDeck, filmPath, filmTitle } from "@/lib/race-film-entry";

export const metadata: Metadata = {
  title: filmTitle.en,
  description: filmDeck.en,
  alternates: { canonical: filmPath, languages: { en: filmPath, "zh-CN": "/zh" + filmPath } },
  openGraph: { images: [{ url: "/covers/race-film.webp", width: 1200, height: 800 }] },
};

export default function Page() {
  return <SiteShell locale="en" route="formula-1" alternateHref={"/zh" + filmPath}><RaceFilmPage locale="en" /></SiteShell>;
}

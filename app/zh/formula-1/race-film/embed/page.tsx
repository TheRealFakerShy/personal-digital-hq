import type { Metadata } from "next";
import { FilmEmbed } from "@/components/race-film/film-console";
import { filmTitle } from "@/lib/race-film-entry";

export const metadata: Metadata = { title: filmTitle.zh, robots: { index: false, follow: true } };

export default function Page() {
  return <FilmEmbed locale="zh" />;
}

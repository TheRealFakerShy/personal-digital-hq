import { lifeNotes } from "@/lib/life-notes";
import { encodePair, pairings, preset } from "@/lib/reading-pairs";
import type { Locale } from "@/lib/site";

export const dynamic = "force-static";

function edition(lang: Locale) {
  const prefix = lang === "zh" ? "/zh" : "";
  return {
    themes: pairings.map(([a, b, zh, en, promptZh, promptEn], i) => ({
      notes: [a, b],
      title: lang === "zh" ? zh : en,
      prompt: lang === "zh" ? promptZh : promptEn,
      href: prefix + "/life?pair=" + encodePair(preset(i, lang)) + "#reading-pairs",
    })),
    notes: lifeNotes.map(note => ({
      slug: note.slug,
      title: note[lang].title,
      paragraphs: note[lang].paragraphs.length,
      href: prefix + note.href,
    })),
  };
}

export function GET() {
  return Response.json({ version: 1, en: edition("en"), zh: edition("zh") });
}
